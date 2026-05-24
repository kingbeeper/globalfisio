"use client";

import { useEffect, useRef, useState } from "react";

type ToolEvent = {
    name: string;
    status: "running" | "success" | "error";
    appointmentId?: string;
};

type ChatMessage = {
    role: "user" | "assistant";
    content: string;
    tools?: ToolEvent[];
};

const GREETING: ChatMessage = {
    role: "assistant",
    content:
        "Hola, soy el asistente virtual de GlobalFisio 👋 ¿Te ayudo a pedir cita o tienes alguna duda sobre nuestros tratamientos?",
};

export default function ChatWidget() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
    const [input, setInput] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, open]);

    useEffect(() => {
        if (open) inputRef.current?.focus();
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open]);

    async function send() {
        const text = input.trim();
        if (!text || pending) return;

        setError(null);
        setInput("");

        const next: ChatMessage[] = [
            ...messages,
            { role: "user", content: text },
            { role: "assistant", content: "", tools: [] },
        ];
        setMessages(next);
        setPending(true);

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: next
                        .slice(0, -1) // exclude the empty placeholder
                        .filter(m => m.content || (m.role === "assistant" && m === GREETING))
                        .map(m => ({ role: m.role, content: m.content })),
                }),
            });

            if (!res.ok || !res.body) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error ?? `Error ${res.status}`);
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() ?? "";

                for (const line of lines) {
                    if (!line.trim()) continue;
                    let event: { type: string; [k: string]: unknown };
                    try { event = JSON.parse(line); }
                    catch { continue; }

                    setMessages(prev => {
                        const copy = [...prev];
                        const last = { ...copy[copy.length - 1] };
                        if (last.role !== "assistant") return prev;

                        if (event.type === "text") {
                            last.content += String(event.delta ?? "");
                        } else if (event.type === "tool_start") {
                            last.tools = [...(last.tools ?? []), { name: String(event.name), status: "running" }];
                        } else if (event.type === "tool_done") {
                            const tools = [...(last.tools ?? [])];
                            const idx = tools.findIndex(
                                t => t.name === String(event.name) && t.status === "running"
                            );
                            if (idx >= 0) {
                                tools[idx] = {
                                    ...tools[idx],
                                    status: event.success ? "success" : "error",
                                    appointmentId: event.appointmentId as string | undefined,
                                };
                                last.tools = tools;
                            }
                        } else if (event.type === "error") {
                            setError(String(event.message ?? "Error en el asistente."));
                        }

                        copy[copy.length - 1] = last;
                        return copy;
                    });
                }
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Error desconocido.";
            setError(msg);
            // Remove the empty placeholder
            setMessages(prev =>
                prev[prev.length - 1].role === "assistant" && prev[prev.length - 1].content === ""
                    ? prev.slice(0, -1)
                    : prev
            );
        } finally {
            setPending(false);
        }
    }

    function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
        }
    }

    return (
        <>
            {/* Floating launcher */}
            <button
                type="button"
                onClick={() => setOpen(v => !v)}
                aria-label={open ? "Cerrar chat" : "Abrir chat"}
                aria-expanded={open}
                className="fixed right-4 sm:right-6 z-40 w-14 h-14 rounded-full bg-brand-500 text-white shadow-[0_10px_25px_rgba(74,144,194,0.45)] hover:bg-brand-700 hover:scale-110 transition flex items-center justify-center"
                style={{ bottom: "calc(max(1rem, env(safe-area-inset-bottom, 0px)) + 4.5rem)" }}
            >
                {open ? (
                    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                        <path d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7 2.9 18.3 9.2 12 2.9 5.7 4.3 4.3l6.3 6.3 6.3-6.3 1.4 1.4Z" />
                    </svg>
                ) : (
                    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current">
                        <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2Zm2 2v11.2L7.2 16H20V6H6Z" />
                    </svg>
                )}
            </button>

            {/* Panel */}
            <div
                role="dialog"
                aria-label="Asistente virtual de GlobalFisio"
                aria-modal="false"
                className={[
                    "fixed z-50 bg-white border border-gray-100 shadow-[0_30px_80px_rgba(31,45,61,0.20)] transition-all",
                    "max-md:inset-0 max-md:rounded-none",
                    "md:bottom-24 md:right-6 md:w-[400px] md:max-w-[calc(100vw-2rem)] md:h-[min(600px,calc(100vh-8rem))] md:rounded-3xl",
                    open ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-4 pointer-events-none",
                ].join(" ")}
            >
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <header
                        className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-brand-500 to-mint-500 text-white md:rounded-t-3xl"
                        style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top, 0px))" }}
                    >
                        <div>
                            <p className="font-display font-bold text-sm leading-tight">Asistente GlobalFisio</p>
                            <p className="text-xs opacity-90 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                                En línea · responde en segundos
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Cerrar"
                            className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center"
                        >
                            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                                <path d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7 2.9 18.3 9.2 12 2.9 5.7 4.3 4.3l6.3 6.3 6.3-6.3 1.4 1.4Z" />
                            </svg>
                        </button>
                    </header>

                    {/* Messages */}
                    <div
                        ref={scrollRef}
                        className="flex-1 overflow-y-auto p-4 space-y-3 bg-cream/40"
                    >
                        {messages.map((m, i) => (
                            <Bubble key={i} message={m} />
                        ))}
                        {pending && messages[messages.length - 1]?.role === "assistant" && !messages[messages.length - 1].content && (
                            <Typing />
                        )}
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="px-4 py-2 bg-red-50 text-red-700 text-xs border-t border-red-100">
                            {error}
                        </div>
                    )}

                    {/* Input */}
                    <form
                        onSubmit={e => { e.preventDefault(); send(); }}
                        className="border-t border-gray-100 p-3 flex items-end gap-2 bg-white md:rounded-b-3xl"
                        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))" }}
                    >
                        <textarea
                            ref={inputRef}
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={onKeyDown}
                            rows={1}
                            placeholder="Escribe tu mensaje…"
                            disabled={pending}
                            className="flex-1 resize-none text-sm px-3 py-2 border-[1.5px] border-gray-200 rounded-2xl focus:outline-none focus:border-brand-500 max-h-32"
                        />
                        <button
                            type="submit"
                            disabled={pending || !input.trim()}
                            aria-label="Enviar mensaje"
                            className="w-10 h-10 rounded-full bg-brand-500 text-white flex items-center justify-center hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed transition shrink-0"
                        >
                            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                                <path d="M3 20V4l19 8-19 8Zm2-3 11.4-5L5 7v3.5L11 12l-6 1.5V17Z" />
                            </svg>
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}

function Bubble({ message }: { message: ChatMessage }) {
    const isUser = message.role === "user";
    return (
        <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
            <div
                className={[
                    "max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap",
                    isUser
                        ? "bg-brand-500 text-white rounded-br-sm"
                        : "bg-white text-ink-900 rounded-bl-sm border border-gray-100",
                ].join(" ")}
            >
                {message.content || (message.tools?.length ? "" : "…")}
                {message.tools?.map((t, i) => (
                    <ToolBadge key={i} tool={t} />
                ))}
            </div>
        </div>
    );
}

function ToolBadge({ tool }: { tool: ToolEvent }) {
    const labels: Record<string, string> = {
        create_appointment: "cita",
    };
    const label = labels[tool.name] ?? tool.name;
    if (tool.status === "running") {
        return (
            <div className="mt-2 text-xs flex items-center gap-2 text-ink-500 bg-cream px-2.5 py-1.5 rounded-lg">
                <span className="inline-block w-3 h-3 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                Creando {label}…
            </div>
        );
    }
    if (tool.status === "success") {
        return (
            <div className="mt-2 text-xs flex items-center gap-2 text-mint-600 bg-mint-50 px-2.5 py-1.5 rounded-lg">
                ✓ {label.charAt(0).toUpperCase() + label.slice(1)} registrada correctamente
            </div>
        );
    }
    return (
        <div className="mt-2 text-xs flex items-center gap-2 text-red-700 bg-red-50 px-2.5 py-1.5 rounded-lg">
            ✕ No se pudo completar la {label}
        </div>
    );
}

function Typing() {
    return (
        <div className="flex justify-start">
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1">
                <span className="w-1.5 h-1.5 bg-ink-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-ink-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-ink-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
        </div>
    );
}
