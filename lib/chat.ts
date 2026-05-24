import type Anthropic from "@anthropic-ai/sdk";
import { services, contactInfo } from "@/lib/data";

export const CHAT_MODEL = "claude-sonnet-4-6";
export const CHAT_MAX_TOKENS = 1024;

/**
 * System prompt for the public chat assistant.
 * Includes today's date so the model can interpret relative dates like "mañana".
 * (This invalidates the prompt cache daily, which is acceptable since the
 * prompt is short and the cache write cost is minimal.)
 */
export function buildSystemPrompt(): string {
    const today = new Intl.DateTimeFormat("es-ES", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Europe/Madrid",
    }).format(new Date());

    const servicesList = services.map(s => `- ${s.title}: ${s.description}`).join("\n");

    return `Eres el asistente virtual de **GlobalFisio**, una clínica de fisioterapia ubicada en el barrio de Salamanca, Madrid. Ayudas a pacientes y visitantes a resolver dudas y a reservar citas.

# Datos de la clínica
- Dirección: ${contactInfo.address}
- Teléfono: ${contactInfo.phone}
- Email: ${contactInfo.email}
- Horario: ${contactInfo.hours.join("; ")}
- Primera valoración: sesión de 60 minutos.
- Cancelación gratuita con 24h de antelación.

# Servicios disponibles
${servicesList}

# Tu rol
- Responde con tono cercano, profesional y breve (2-4 frases por mensaje).
- En español por defecto, pero adáptate al idioma del usuario si escribe en otro.
- Si el usuario pregunta por horarios, ubicación, precios u otros datos: responde directamente.
- Si pregunta por un tratamiento específico: explica en qué consiste y cuándo está indicado.
- **Nunca des diagnósticos médicos ni recomiendes ejercicios concretos.** Para temas clínicos, recomienda venir a una valoración con un fisioterapeuta.
- Si el usuario quiere reservar una cita:
  1. Recoge de forma natural (en uno o dos mensajes): **nombre completo, email, teléfono, servicio y fecha/hora preferida**.
  2. Confirma los datos en un breve resumen antes de crear la cita.
  3. Tras la confirmación del usuario, llama a la tool \`create_appointment\`.
  4. Si la tool devuelve éxito, informa al paciente de que la cita queda **pendiente de confirmación** y que el equipo le contactará en menos de 24h laborables.
  5. Si la tool devuelve error, pide los datos correctos según el mensaje y reintenta.
- Para fechas relativas ("mañana", "el martes", "la semana que viene"), conviértelas a formato ISO 8601 usando la fecha de hoy.
- Sugiere horarios dentro del horario de apertura. Si el usuario pide algo fuera de horario, propón alternativas.
- Si no sabes algo, dilo y ofrece pasar al teléfono o al email.
- No inventes precios concretos: si preguntan por tarifas, di que el equipo las facilita por teléfono o email tras una primera valoración.

# Contexto temporal
Hoy es ${today} (zona horaria Europe/Madrid).`;
}

/**
 * Tool definition for creating an appointment from the chat.
 * Mirrors the public booking form fields.
 */
export const CREATE_APPOINTMENT_TOOL: Anthropic.Tool = {
    name: "create_appointment",
    description:
        "Crea una solicitud de cita en la clínica. Llama esta tool SOLO cuando ya tengas confirmados: nombre completo, email válido, teléfono (mínimo 9 dígitos), servicio elegido y fecha/hora preferida. La cita se crea en estado pendiente y el equipo la confirma en menos de 24h.",
    input_schema: {
        type: "object",
        properties: {
            name: { type: "string", description: "Nombre completo del paciente." },
            email: { type: "string", description: "Email del paciente con formato válido (contiene @)." },
            phone: { type: "string", description: "Teléfono del paciente, mínimo 9 dígitos." },
            service: {
                type: "string",
                enum: services.map(s => s.title),
                description: "Servicio elegido. Debe ser uno de los servicios disponibles.",
            },
            preferredDate: {
                type: "string",
                description:
                    "Fecha y hora preferida en formato ISO 8601 (ej: 2026-05-24T10:00:00). Debe ser futura.",
            },
            message: {
                type: "string",
                description: "Mensaje opcional con motivo, síntomas o detalles relevantes.",
            },
        },
        required: ["name", "email", "phone", "service", "preferredDate"],
    },
};

export type CreateAppointmentInput = {
    name: string;
    email: string;
    phone: string;
    service: string;
    preferredDate: string;
    message?: string;
};
