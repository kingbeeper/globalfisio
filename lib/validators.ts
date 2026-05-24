import { z } from "zod";

export const APPOINTMENT_STATUSES = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"] as const;
export type AppointmentStatusValue = (typeof APPOINTMENT_STATUSES)[number];

const phoneRegex = /^[\d\s+()-]{9,}$/;

// Used by the public booking form
export const publicBookingSchema = z.object({
    name: z.string().trim().min(2, "Indica tu nombre completo."),
    email: z.string().trim().email("Email no válido."),
    phone: z.string().trim().regex(phoneRegex, "Teléfono no válido."),
    service: z.string().trim().min(2, "Selecciona un servicio."),
    preferredDate: z.coerce.date().refine(d => d.getTime() > Date.now(), {
        message: "La fecha debe ser futura.",
    }),
    message: z.string().trim().max(1000).optional().or(z.literal("")),
    rgpd: z.union([z.literal("on"), z.literal("true"), z.boolean()]).refine(v => !!v, {
        message: "Debes aceptar la política de privacidad.",
    }),
});

export type PublicBookingInput = z.infer<typeof publicBookingSchema>;

// Used by admin create / edit
export const adminAppointmentSchema = z.object({
    name: z.string().trim().min(2),
    email: z.string().trim().email(),
    phone: z.string().trim().regex(phoneRegex),
    service: z.string().trim().min(2),
    preferredDate: z.coerce.date(),
    message: z.string().trim().max(1000).optional().or(z.literal("")),
    status: z.enum(APPOINTMENT_STATUSES).default("PENDING"),
    adminNotes: z.string().trim().max(2000).optional().or(z.literal("")),
    therapistId: z.string().min(1).optional().or(z.literal("")),
});

export type AdminAppointmentInput = z.infer<typeof adminAppointmentSchema>;

export const statusUpdateSchema = z.object({
    id: z.string().min(1),
    status: z.enum(APPOINTMENT_STATUSES),
});

// ============================================================
// Tasks
// ============================================================

export const taskSchema = z.object({
    title: z.string().trim().min(2, "Indica un título."),
    description: z.string().trim().max(2000).optional().or(z.literal("")),
    dueDate: z.union([z.coerce.date(), z.literal(""), z.null()]).optional(),
    patientEmail: z.string().trim().email().optional().or(z.literal("")),
});

export type TaskInput = z.infer<typeof taskSchema>;

// ============================================================
// Blog
// ============================================================

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const blogPostSchema = z.object({
    slug: z
        .string()
        .trim()
        .min(3, "Slug muy corto.")
        .max(120)
        .regex(slugRegex, "Slug: solo letras minúsculas, números y guiones."),
    title: z.string().trim().min(3, "Indica un título.").max(160),
    excerpt: z.string().trim().min(10, "Resumen muy corto.").max(300),
    content: z.string().trim().min(50, "Contenido muy corto (mínimo 50 caracteres)."),
    coverImage: z
        .string()
        .trim()
        .url("URL de imagen no válida.")
        .optional()
        .or(z.literal("")),
    isPublished: z
        .union([z.literal("on"), z.literal("true"), z.literal(""), z.boolean()])
        .optional()
        .transform(v => v === true || v === "on" || v === "true"),
});

export type BlogPostInput = z.infer<typeof blogPostSchema>;

export function slugify(input: string): string {
    return input
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "") // strip accents
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 120);
}

// ============================================================
// Therapists
// ============================================================

const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;

export const therapistSchema = z.object({
    name: z.string().trim().min(2, "Nombre muy corto.").max(120),
    email: z.string().trim().email().optional().or(z.literal("")),
    color: z.string().trim().regex(hexColorRegex, "Color en formato #RRGGBB.").default("#4A90C2"),
    specialty: z.string().trim().max(200).optional().or(z.literal("")),
    bio: z.string().trim().max(2000).optional().or(z.literal("")),
    isActive: z
        .union([z.literal("on"), z.literal("true"), z.literal(""), z.boolean()])
        .optional()
        .transform(v => v === true || v === "on" || v === "true"),
});

export type TherapistInput = z.infer<typeof therapistSchema>;

// ============================================================
// Clinical notes (SOAP)
// ============================================================

export const clinicalNoteSchema = z.object({
    subjective: z.string().trim().max(4000).optional().or(z.literal("")),
    objective:  z.string().trim().max(4000).optional().or(z.literal("")),
    assessment: z.string().trim().max(4000).optional().or(z.literal("")),
    plan:       z.string().trim().max(4000).optional().or(z.literal("")),
});

export type ClinicalNoteInput = z.infer<typeof clinicalNoteSchema>;

// ============================================================
// Waitlist
// ============================================================

const optionalDate = z
    .union([z.coerce.date(), z.literal(""), z.null()])
    .optional()
    .transform(v => (v instanceof Date ? v : null));

export const waitlistEntrySchema = z
    .object({
        name: z.string().trim().min(2, "Indica tu nombre completo."),
        email: z.string().trim().email("Email no válido."),
        phone: z.string().trim().regex(phoneRegex, "Teléfono no válido."),
        service: z.string().trim().min(2, "Selecciona un servicio."),
        earliestDate: optionalDate,
        latestDate: optionalDate,
        notes: z.string().trim().max(1000).optional().or(z.literal("")),
        rgpd: z.union([z.literal("on"), z.literal("true"), z.boolean()]).refine(v => !!v, {
            message: "Debes aceptar la política de privacidad.",
        }),
    })
    .refine(
        v => !v.earliestDate || !v.latestDate || v.earliestDate <= v.latestDate,
        { message: "La fecha inicial debe ser anterior a la final.", path: ["latestDate"] }
    );

export type WaitlistEntryInput = z.infer<typeof waitlistEntrySchema>;

export const waitlistProposalSchema = z.object({
    proposedDate: z.coerce.date().refine(d => d.getTime() > Date.now(), {
        message: "La fecha propuesta debe ser futura.",
    }),
});

export type WaitlistProposalInput = z.infer<typeof waitlistProposalSchema>;

// ============================================================
// Invoicing — Verifactu MVP
// ============================================================

const nifRegex = /^[A-Z0-9]{8,10}$/i; // permissive; AEAT-format validation could be tighter
const seriesCodeRegex = /^[A-Z0-9-]{1,10}$/i;

export const INVOICE_KINDS = ["ORDINARY", "SIMPLIFIED", "RECTIFICATIVA"] as const;
export type InvoiceKindValue = (typeof INVOICE_KINDS)[number];
export const INVOICE_STATUSES = ["DRAFT", "ISSUED", "RECTIFIED", "CANCELLED"] as const;
export type InvoiceStatusValue = (typeof INVOICE_STATUSES)[number];

export const issuerSettingsSchema = z.object({
    name: z.string().trim().min(2, "Indica la razón social o tu nombre fiscal.").max(160),
    nif: z.string().trim().regex(nifRegex, "NIF/CIF no válido."),
    address: z.string().trim().min(4, "Indica la dirección fiscal.").max(200),
    postalCode: z.string().trim().min(4).max(10),
    city: z.string().trim().min(2).max(80),
    province: z.string().trim().min(2).max(80),
    country: z.string().trim().min(2).max(40).default("ES"),
    email: z.string().trim().email().optional().or(z.literal("")),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    verifactuProduction: z
        .union([z.literal("on"), z.literal("true"), z.literal(""), z.boolean()])
        .optional()
        .transform(v => v === true || v === "on" || v === "true"),
});

export type IssuerSettingsInput = z.infer<typeof issuerSettingsSchema>;

export const invoiceSeriesSchema = z.object({
    code: z.string().trim().regex(seriesCodeRegex, "Código de serie: letras/números/guiones, máx 10.").transform(s => s.toUpperCase()),
    description: z.string().trim().max(200).optional().or(z.literal("")),
    nextNumber: z.coerce.number().int().min(1, "Debe ser ≥ 1.").default(1),
    isDefault: z
        .union([z.literal("on"), z.literal("true"), z.literal(""), z.boolean()])
        .optional()
        .transform(v => v === true || v === "on" || v === "true"),
});

export type InvoiceSeriesInput = z.infer<typeof invoiceSeriesSchema>;

const invoiceLineSchema = z.object({
    description: z.string().trim().min(2, "Descripción muy corta.").max(200),
    quantity: z.coerce.number().int().min(1, "Mínimo 1."),
    unitPriceCents: z.coerce.number().int().min(0, "Importe no válido."),
    vatRatePct: z.coerce.number().int().min(0).max(21, "IVA fuera de rango."),
});

export type InvoiceLineInput = z.infer<typeof invoiceLineSchema>;

export const invoiceDraftSchema = z.object({
    seriesId: z.string().min(1, "Selecciona la serie."),
    kind: z.enum(INVOICE_KINDS).default("ORDINARY"),
    customerName: z.string().trim().min(2, "Indica el nombre del paciente.").max(160),
    customerNif: z.string().trim().regex(nifRegex, "NIF no válido.").optional().or(z.literal("")),
    customerEmail: z.string().trim().email("Email no válido.").optional().or(z.literal("")),
    customerAddress: z.string().trim().max(200).optional().or(z.literal("")),
    vatExemptReason: z.string().trim().max(200).optional().or(z.literal("")),
    notes: z.string().trim().max(1000).optional().or(z.literal("")),
    appointmentId: z.string().optional().or(z.literal("")),
    rectifiesId: z.string().optional().or(z.literal("")),
    lines: z.array(invoiceLineSchema).min(1, "Añade al menos una línea."),
});

export type InvoiceDraftInput = z.infer<typeof invoiceDraftSchema>;
