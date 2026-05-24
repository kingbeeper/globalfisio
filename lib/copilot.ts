import Anthropic from "@anthropic-ai/sdk";

export const COPILOT_MODEL = "claude-sonnet-4-6";

export type CopilotMode = "summary" | "follow-up" | "continuity";

// Shared system prompt for the admin copilot. Cached with `cache_control:
// ephemeral` so repeated calls in the same session reuse the 5-min cache hit
// even though only `mode` and task-specific instructions vary in the user turn.
function baseSystemPrompt(): string {
    return `Eres el copiloto clínico de **GlobalFisio**, una clínica de fisioterapia en el barrio de Salamanca (Madrid). Asistes a los fisioterapeutas y al equipo administrativo dentro del panel privado.

# Reglas no negociables
- **Nunca emites diagnósticos médicos.** Tu rol es organizar y reformular información existente, no concluir nuevos diagnósticos.
- No inventes datos clínicos, fechas ni ejercicios concretos no incluidos en el contexto.
- Tono profesional, conciso y empático. Español neutro de España.
- Si la información es insuficiente, dilo abiertamente en una frase y propón qué falta.
- No incluyas saludos del tipo "¡Hola!" ni cierres del tipo "Espero que esto te ayude". Vas directo al contenido pedido.
- No uses emojis salvo que el contexto lo pida explícitamente.

# Contexto operativo
- Primera valoración: 60 min. Sesiones de seguimiento: 45 min.
- Cancelación gratuita con 24h de antelación.
- Servicios habituales: fisioterapia deportiva, rehabilitación post-operatoria, suelo pélvico, fisioterapia infantil, terapia manual, electroterapia.

# Salida
- Devuelve **solo** el contenido pedido, sin metaetiquetas tipo "Aquí tienes:" ni explicaciones del proceso.
- Cuando el modo lo pida, respeta el formato exacto solicitado.`;
}

export function systemPromptBlocks(): Anthropic.TextBlockParam[] {
    return [
        {
            type: "text",
            text: baseSystemPrompt(),
            cache_control: { type: "ephemeral" },
        },
    ];
}

// ------------------------------------------------------------
// Inputs
// ------------------------------------------------------------

export type AppointmentForCopilot = {
    service: string;
    preferredDate: Date;
    status: string;
    therapistName?: string | null;
    adminNotes?: string | null;
    message?: string | null;
    note?: {
        subjective?: string | null;
        objective?: string | null;
        assessment?: string | null;
        plan?: string | null;
    } | null;
};

export type PatientCopilotContext = {
    name: string;
    appointments: AppointmentForCopilot[];
};

function fmt(d: Date) {
    return new Intl.DateTimeFormat("es-ES", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Europe/Madrid",
    }).format(d);
}

function renderAppointment(a: AppointmentForCopilot, idx: number): string {
    const parts: string[] = [];
    parts.push(`Cita ${idx + 1} — ${a.service} · ${fmt(a.preferredDate)} · ${a.status}`);
    if (a.therapistName) parts.push(`  Fisio: ${a.therapistName}`);
    if (a.message) parts.push(`  Motivo del paciente: ${a.message}`);
    if (a.adminNotes) parts.push(`  Notas internas: ${a.adminNotes}`);
    if (a.note) {
        const { subjective, objective, assessment, plan } = a.note;
        if (subjective || objective || assessment || plan) {
            parts.push(`  Nota clínica (SOAP):`);
            if (subjective) parts.push(`    S: ${subjective}`);
            if (objective)  parts.push(`    O: ${objective}`);
            if (assessment) parts.push(`    A: ${assessment}`);
            if (plan)       parts.push(`    P: ${plan}`);
        }
    }
    return parts.join("\n");
}

export function renderPatientContext(ctx: PatientCopilotContext): string {
    const header = `Paciente: ${ctx.name}\nTotal de citas en historial: ${ctx.appointments.length}`;
    const body = ctx.appointments.map(renderAppointment).join("\n\n");
    return `${header}\n\n${body}`;
}

// ------------------------------------------------------------
// User-turn instructions per mode
// ------------------------------------------------------------

export function userInstruction(mode: CopilotMode, ctx: string): string {
    if (mode === "summary") {
        return `${ctx}\n\n---\n\nGenera un **resumen clínico narrativo** del paciente en 4-6 frases, pensado para que otro fisioterapeuta del equipo se ponga al día rápido. Incluye:\n- Motivo principal de consulta y evolución\n- Tratamientos aplicados hasta la fecha\n- Estado actual y respuesta al tratamiento\n- Próximos pasos previstos si los hay\n\nNo listas ni bullets — texto corrido. Empieza con el nombre del paciente.`;
    }
    if (mode === "follow-up") {
        return `${ctx}\n\n---\n\nRedacta un **email de seguimiento** breve para el paciente tras esta sesión. Empieza con "Hola [nombre]," y firma como "El equipo de GlobalFisio". 5-8 frases. Tono cercano y profesional. Pregunta cómo se encuentra desde la sesión, recuerda las indicaciones generales acordadas (si la nota SOAP las menciona en el plan, alúdelas brevemente sin entrar en detalle prescriptivo) y ofrece responder por email o teléfono ante dudas. **No prescribas ejercicios nuevos ni dosis.** Devuelve solo el cuerpo del email, sin asunto ni cabecera.`;
    }
    // continuity
    return `${ctx}\n\n---\n\nA partir de la última nota SOAP, propón un **plan de continuidad de 2-3 sesiones**, con:\n- Objetivo de cada sesión (una frase)\n- Tipo de intervención sugerida (categorías generales: terapia manual, ejercicio terapéutico, electroterapia, educación al paciente — no prescripciones específicas)\n- Criterios para revisar el plan o derivar\n\nFormato markdown con epígrafes "### Sesión 1", "### Sesión 2", etc., y al final un epígrafe "### Criterios de revisión". Termina con esta línea exacta en cursiva: *Sugerencia generada por IA. Revisa y adapta según criterio clínico antes de aplicar.*`;
}
