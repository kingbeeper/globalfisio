import Anthropic from "@anthropic-ai/sdk";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { publicBookingSchema } from "@/lib/validators";
import {
    notifyAdminNewRequest,
    notifyClientNewRequest,
} from "@/lib/email";
import {
    CHAT_MAX_TOKENS,
    CHAT_MODEL,
    CREATE_APPOINTMENT_TOOL,
    buildSystemPrompt,
    type CreateAppointmentInput,
} from "@/lib/chat";

export const runtime = "nodejs";
export const maxDuration = 60;

type ChatMessage = {
    role: "user" | "assistant";
    content: string;
};

const MAX_ITERATIONS = 5;
const MAX_HISTORY = 20;

export async function POST(req: Request) {
    if (!process.env.ANTHROPIC_API_KEY) {
        return Response.json(
            { error: "El asistente no está configurado. Define ANTHROPIC_API_KEY en el servidor." },
            { status: 503 }
        );
    }

    let body: { messages?: ChatMessage[] };
    try {
        body = await req.json();
    } catch {
        return Response.json({ error: "Cuerpo no válido." }, { status: 400 });
    }

    const messages = Array.isArray(body.messages) ? body.messages.slice(-MAX_HISTORY) : null;
    if (!messages?.length) {
        return Response.json({ error: "Faltan mensajes." }, { status: 400 });
    }

    const client = new Anthropic();
    const encoder = new TextEncoder();

    const stream = new ReadableStream<Uint8Array>({
        async start(controller) {
            function emit(event: Record<string, unknown>) {
                controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
            }

            try {
                // Build the conversation. SDK message params allow rich content
                // (text + tool_use + tool_result), but the incoming history is
                // always plain text strings from the browser.
                const convo: Anthropic.MessageParam[] = messages.map(m => ({
                    role: m.role,
                    content: m.content,
                }));

                for (let iter = 0; iter < MAX_ITERATIONS; iter++) {
                    const claudeStream = client.messages.stream({
                        model: CHAT_MODEL,
                        max_tokens: CHAT_MAX_TOKENS,
                        system: [
                            {
                                type: "text",
                                text: buildSystemPrompt(),
                                cache_control: { type: "ephemeral" },
                            },
                        ],
                        tools: [CREATE_APPOINTMENT_TOOL],
                        messages: convo,
                    });

                    claudeStream.on("text", delta => {
                        emit({ type: "text", delta });
                    });

                    const finalMessage = await claudeStream.finalMessage();
                    convo.push({ role: "assistant", content: finalMessage.content });

                    if (finalMessage.stop_reason !== "tool_use") {
                        break;
                    }

                    // Execute every tool_use block in this turn
                    const toolResults: Anthropic.ToolResultBlockParam[] = [];
                    for (const block of finalMessage.content) {
                        if (block.type !== "tool_use") continue;

                        emit({ type: "tool_start", name: block.name });

                        try {
                            const result = await runTool(block.name, block.input);
                            emit({
                                type: "tool_done",
                                name: block.name,
                                success: result.ok,
                                ...(result.ok ? { appointmentId: result.id } : { error: result.error }),
                            });
                            toolResults.push({
                                type: "tool_result",
                                tool_use_id: block.id,
                                content: JSON.stringify(result),
                                is_error: !result.ok,
                            });
                        } catch (err) {
                            const message = err instanceof Error ? err.message : "Tool execution failed";
                            emit({ type: "tool_done", name: block.name, success: false, error: message });
                            toolResults.push({
                                type: "tool_result",
                                tool_use_id: block.id,
                                content: JSON.stringify({ ok: false, error: message }),
                                is_error: true,
                            });
                        }
                    }
                    convo.push({ role: "user", content: toolResults });
                }

                emit({ type: "done" });
            } catch (err) {
                console.error("[api/chat] error:", err);
                const message =
                    err instanceof Anthropic.APIError
                        ? `Error de la API (${err.status}): ${err.message}`
                        : err instanceof Error
                        ? err.message
                        : "Error desconocido";
                emit({ type: "error", message });
            } finally {
                controller.close();
            }
        },
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "application/x-ndjson; charset=utf-8",
            "Cache-Control": "no-store, no-transform",
            "X-Accel-Buffering": "no",
        },
    });
}

type ToolResult =
    | { ok: true; id: string; scheduledFor: string; serviceName: string }
    | { ok: false; error: string };

async function runTool(name: string, input: unknown): Promise<ToolResult> {
    if (name !== "create_appointment") {
        return { ok: false, error: `Tool no reconocida: ${name}` };
    }

    const data = input as Partial<CreateAppointmentInput>;
    const parsed = publicBookingSchema.safeParse({
        name: data.name,
        email: data.email,
        phone: data.phone,
        service: data.service,
        preferredDate: data.preferredDate,
        message: data.message ?? "",
        rgpd: true, // The chat UI shows the privacy notice before opening.
    });

    if (!parsed.success) {
        const fieldErrors = parsed.error.flatten().fieldErrors;
        const summary = Object.entries(fieldErrors)
            .map(([field, errs]) => `${field}: ${errs?.[0] ?? "inválido"}`)
            .join("; ");
        return { ok: false, error: `Datos inválidos. ${summary}` };
    }

    const created = await prisma.appointment.create({
        data: {
            name: parsed.data.name,
            email: parsed.data.email,
            phone: parsed.data.phone,
            service: parsed.data.service,
            preferredDate: parsed.data.preferredDate,
            message: parsed.data.message || null,
        },
    });

    await Promise.allSettled([
        notifyClientNewRequest(created),
        notifyAdminNewRequest(created),
    ]);

    revalidatePath("/admin");
    revalidatePath("/admin/citas");

    return {
        ok: true,
        id: created.id,
        scheduledFor: created.preferredDate.toISOString(),
        serviceName: created.service,
    };
}
