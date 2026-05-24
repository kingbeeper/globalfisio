"use server";

import Anthropic from "@anthropic-ai/sdk";
import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
    COPILOT_MODEL,
    renderPatientContext,
    systemPromptBlocks,
    userInstruction,
    type CopilotMode,
} from "@/lib/copilot";
import {
    adminAppointmentSchema,
    blogPostSchema,
    clinicalNoteSchema,
    invoiceDraftSchema,
    invoiceSeriesSchema,
    issuerSettingsSchema,
    publicBookingSchema,
    statusUpdateSchema,
    taskSchema,
    therapistSchema,
    waitlistEntrySchema,
    waitlistProposalSchema,
    type AppointmentStatusValue,
    type InvoiceKindValue,
} from "@/lib/validators";
import { computeInvoiceHash, computeLine, formatFullNumber, sumTotals } from "@/lib/invoices";
import {
    notifyAdminNewRequest,
    notifyClientNewRequest,
    notifyClientStatusChange,
    notifyWaitlistProposal,
    notifyWaitlistSlotAvailable,
} from "@/lib/email";

function siteBaseUrl(): string {
    return process.env.AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001";
}

// ============================================================
// Public
// ============================================================

export type BookingState = {
    ok?: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
};

export async function createPublicBooking(
    _prev: BookingState | undefined,
    formData: FormData
): Promise<BookingState> {
    const parsed = publicBookingSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        service: formData.get("service"),
        preferredDate: formData.get("date"),
        message: formData.get("message") ?? "",
        rgpd: formData.get("rgpd"),
    });

    if (!parsed.success) {
        return {
            ok: false,
            error: "Revisa los campos marcados.",
            fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
        };
    }

    const data = parsed.data;
    const appt = await prisma.appointment.create({
        data: {
            name: data.name,
            email: data.email,
            phone: data.phone,
            service: data.service,
            preferredDate: data.preferredDate,
            message: data.message || null,
        },
    });

    await Promise.allSettled([
        notifyClientNewRequest(appt),
        notifyAdminNewRequest(appt),
    ]);

    revalidatePath("/admin");
    revalidatePath("/admin/citas");

    return { ok: true };
}

// ============================================================
// Admin — guarded
// ============================================================

async function requireAdmin() {
    const session = await auth();
    if (!session?.user) throw new Error("UNAUTHENTICATED");
    return session.user;
}

export async function createAppointment(formData: FormData) {
    await requireAdmin();

    const parsed = adminAppointmentSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        service: formData.get("service"),
        preferredDate: formData.get("preferredDate"),
        message: formData.get("message") ?? "",
        status: formData.get("status") || "PENDING",
        adminNotes: formData.get("adminNotes") ?? "",
        therapistId: formData.get("therapistId") ?? "",
    });

    if (!parsed.success) {
        return { ok: false, error: "Datos no válidos." };
    }

    const { therapistId, ...rest } = parsed.data;
    const created = await prisma.appointment.create({
        data: {
            ...rest,
            message: rest.message || null,
            adminNotes: rest.adminNotes || null,
            therapistId: therapistId || null,
        },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/citas");
    revalidatePath("/admin/calendario");
    redirect(`/admin/citas/${created.id}`);
}

export async function updateAppointment(id: string, formData: FormData) {
    await requireAdmin();

    const parsed = adminAppointmentSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        service: formData.get("service"),
        preferredDate: formData.get("preferredDate"),
        message: formData.get("message") ?? "",
        status: formData.get("status") || "PENDING",
        adminNotes: formData.get("adminNotes") ?? "",
        therapistId: formData.get("therapistId") ?? "",
    });

    if (!parsed.success) {
        return { ok: false, error: "Datos no válidos." };
    }

    const prev = await prisma.appointment.findUnique({ where: { id } });
    const { therapistId, ...rest } = parsed.data;
    const updated = await prisma.appointment.update({
        where: { id },
        data: {
            ...rest,
            message: rest.message || null,
            adminNotes: rest.adminNotes || null,
            therapistId: therapistId || null,
        },
    });

    if (prev && prev.status !== updated.status) {
        await notifyClientStatusChange(updated).catch(() => {});
    }

    revalidatePath("/admin");
    revalidatePath("/admin/citas");
    revalidatePath("/admin/calendario");
    revalidatePath(`/admin/citas/${id}`);
    return { ok: true };
}

// Lightweight reschedule used by calendar drag & drop
export async function rescheduleAppointment(id: string, newDateISO: string) {
    await requireAdmin();
    const newDate = new Date(newDateISO);
    if (Number.isNaN(newDate.getTime())) {
        return { ok: false, error: "Fecha no válida." };
    }
    await prisma.appointment.update({
        where: { id },
        data: { preferredDate: newDate },
    });
    revalidatePath("/admin");
    revalidatePath("/admin/citas");
    revalidatePath("/admin/calendario");
    revalidatePath(`/admin/citas/${id}`);
    return { ok: true };
}

export async function setAppointmentStatus(id: string, status: AppointmentStatusValue) {
    await requireAdmin();

    const parsed = statusUpdateSchema.safeParse({ id, status });
    if (!parsed.success) return { ok: false, error: "Estado no válido." };

    const prev = await prisma.appointment.findUnique({
        where: { id },
        select: { status: true, service: true, preferredDate: true },
    });

    const updated = await prisma.appointment.update({
        where: { id },
        data: { status },
    });

    await notifyClientStatusChange(updated).catch(() => {});

    // If the appointment was just cancelled (and wasn't cancelled before),
    // notify the next waitlist entry that fits the freed slot.
    if (status === "CANCELLED" && prev?.status !== "CANCELLED" && prev?.service) {
        await notifyNextWaitlistFor(prev.service, prev.preferredDate).catch(() => {});
    }

    revalidatePath("/admin");
    revalidatePath("/admin/citas");
    revalidatePath("/admin/calendario");
    revalidatePath(`/admin/citas/${id}`);
    return { ok: true };
}

// ============================================================
// Therapists
// ============================================================

function parseTherapistForm(formData: FormData) {
    return therapistSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email") ?? "",
        color: formData.get("color") || "#4A90C2",
        specialty: formData.get("specialty") ?? "",
        bio: formData.get("bio") ?? "",
        isActive: formData.get("isActive") ?? false,
    });
}

export async function createTherapist(formData: FormData) {
    await requireAdmin();
    const parsed = parseTherapistForm(formData);
    if (!parsed.success) {
        const first = Object.entries(parsed.error.flatten().fieldErrors)
            .map(([f, errs]) => `${f}: ${errs?.[0]}`)
            .join(" · ");
        return { ok: false, error: first || "Datos no válidos." };
    }

    const created = await prisma.therapist.create({
        data: {
            name: parsed.data.name,
            email: parsed.data.email || null,
            color: parsed.data.color,
            specialty: parsed.data.specialty || null,
            bio: parsed.data.bio || null,
            isActive: parsed.data.isActive,
        },
    });

    revalidatePath("/admin/equipo");
    revalidatePath("/admin/calendario");
    redirect(`/admin/equipo/${created.id}`);
}

export async function updateTherapist(id: string, formData: FormData) {
    await requireAdmin();
    const parsed = parseTherapistForm(formData);
    if (!parsed.success) {
        const first = Object.entries(parsed.error.flatten().fieldErrors)
            .map(([f, errs]) => `${f}: ${errs?.[0]}`)
            .join(" · ");
        return { ok: false, error: first || "Datos no válidos." };
    }

    await prisma.therapist.update({
        where: { id },
        data: {
            name: parsed.data.name,
            email: parsed.data.email || null,
            color: parsed.data.color,
            specialty: parsed.data.specialty || null,
            bio: parsed.data.bio || null,
            isActive: parsed.data.isActive,
        },
    });

    revalidatePath("/admin/equipo");
    revalidatePath(`/admin/equipo/${id}`);
    revalidatePath("/admin/calendario");
    revalidatePath("/admin/citas");
    return { ok: true };
}

export async function deleteTherapist(id: string) {
    await requireAdmin();
    // Detach from appointments first so we can delete safely
    await prisma.appointment.updateMany({
        where: { therapistId: id },
        data: { therapistId: null },
    });
    await prisma.clinicalNote.updateMany({
        where: { therapistId: id },
        data: { therapistId: null },
    });
    await prisma.therapist.delete({ where: { id } });
    revalidatePath("/admin/equipo");
    revalidatePath("/admin/calendario");
    revalidatePath("/admin/citas");
    redirect("/admin/equipo");
}

// ============================================================
// Clinical notes (SOAP)
// ============================================================

export async function saveClinicalNote(appointmentId: string, formData: FormData) {
    const user = await requireAdmin();
    const parsed = clinicalNoteSchema.safeParse({
        subjective: formData.get("subjective") ?? "",
        objective: formData.get("objective") ?? "",
        assessment: formData.get("assessment") ?? "",
        plan: formData.get("plan") ?? "",
    });
    if (!parsed.success) {
        return { ok: false, error: "Datos no válidos." };
    }

    const appt = await prisma.appointment.findUnique({
        where: { id: appointmentId },
        select: { therapistId: true, email: true },
    });
    if (!appt) return { ok: false, error: "Cita no encontrada." };

    // Look up therapist by linked user if available
    const therapistRecord = await prisma.therapist.findUnique({
        where: { userId: user.id },
        select: { id: true },
    }).catch(() => null);

    const therapistId = appt.therapistId ?? therapistRecord?.id ?? null;

    const data = {
        subjective: parsed.data.subjective || null,
        objective: parsed.data.objective || null,
        assessment: parsed.data.assessment || null,
        plan: parsed.data.plan || null,
        therapistId,
    };

    await prisma.clinicalNote.upsert({
        where: { appointmentId },
        update: data,
        create: { appointmentId, ...data },
    });

    revalidatePath(`/admin/citas/${appointmentId}`);
    revalidatePath(`/admin/pacientes/${encodeURIComponent(appt.email)}`);
    return { ok: true };
}

export async function deleteClinicalNote(appointmentId: string) {
    await requireAdmin();
    const appt = await prisma.appointment.findUnique({
        where: { id: appointmentId },
        select: { email: true },
    });
    await prisma.clinicalNote.delete({ where: { appointmentId } }).catch(() => null);
    revalidatePath(`/admin/citas/${appointmentId}`);
    if (appt) revalidatePath(`/admin/pacientes/${encodeURIComponent(appt.email)}`);
    return { ok: true };
}

export async function deleteAppointment(id: string) {
    await requireAdmin();
    await prisma.appointment.delete({ where: { id } });
    revalidatePath("/admin");
    revalidatePath("/admin/citas");
    redirect("/admin/citas");
}

// ============================================================
// Tasks
// ============================================================

function parseTaskForm(formData: FormData) {
    return taskSchema.safeParse({
        title: formData.get("title"),
        description: formData.get("description") ?? "",
        dueDate: formData.get("dueDate") || undefined,
        patientEmail: formData.get("patientEmail") ?? "",
    });
}

export async function createTask(formData: FormData) {
    await requireAdmin();
    const parsed = parseTaskForm(formData);
    if (!parsed.success) return { ok: false, error: "Datos no válidos." };

    const { title, description, dueDate, patientEmail } = parsed.data;

    await prisma.task.create({
        data: {
            title,
            description: description || null,
            dueDate: dueDate instanceof Date ? dueDate : null,
            patientEmail: patientEmail || null,
        },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/tareas");
    if (patientEmail) revalidatePath(`/admin/pacientes/${encodeURIComponent(patientEmail)}`);
    return { ok: true };
}

export async function toggleTask(id: string) {
    await requireAdmin();
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) return { ok: false };

    const completed = !task.completed;
    await prisma.task.update({
        where: { id },
        data: { completed, completedAt: completed ? new Date() : null },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/tareas");
    if (task.patientEmail) revalidatePath(`/admin/pacientes/${encodeURIComponent(task.patientEmail)}`);
    return { ok: true };
}

export async function deleteTask(id: string) {
    await requireAdmin();
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) return { ok: false };
    await prisma.task.delete({ where: { id } });

    revalidatePath("/admin");
    revalidatePath("/admin/tareas");
    if (task.patientEmail) revalidatePath(`/admin/pacientes/${encodeURIComponent(task.patientEmail)}`);
    return { ok: true };
}

// ============================================================
// Blog
// ============================================================

function parseBlogForm(formData: FormData) {
    return blogPostSchema.safeParse({
        slug: formData.get("slug"),
        title: formData.get("title"),
        excerpt: formData.get("excerpt"),
        content: formData.get("content"),
        coverImage: formData.get("coverImage") ?? "",
        isPublished: formData.get("isPublished") ?? false,
    });
}

export async function createBlogPost(formData: FormData) {
    const user = await requireAdmin();
    const parsed = parseBlogForm(formData);
    if (!parsed.success) {
        const first = Object.entries(parsed.error.flatten().fieldErrors)
            .map(([f, errs]) => `${f}: ${errs?.[0]}`)
            .join(" · ");
        return { ok: false, error: first || "Datos no válidos." };
    }

    const { slug, title, excerpt, content, coverImage, isPublished } = parsed.data;

    const exists = await prisma.blogPost.findUnique({ where: { slug } });
    if (exists) return { ok: false, error: "Ya existe un post con ese slug." };

    const created = await prisma.blogPost.create({
        data: {
            slug,
            title,
            excerpt,
            content,
            coverImage: coverImage || null,
            isPublished,
            publishedAt: isPublished ? new Date() : null,
            authorId: user.id,
        },
    });

    revalidatePath("/blog");
    revalidatePath("/admin/blog");
    redirect(`/admin/blog/${created.id}`);
}

export async function updateBlogPost(id: string, formData: FormData) {
    await requireAdmin();
    const parsed = parseBlogForm(formData);
    if (!parsed.success) {
        const first = Object.entries(parsed.error.flatten().fieldErrors)
            .map(([f, errs]) => `${f}: ${errs?.[0]}`)
            .join(" · ");
        return { ok: false, error: first || "Datos no válidos." };
    }

    const { slug, title, excerpt, content, coverImage, isPublished } = parsed.data;

    // Detect slug conflicts
    const slugClash = await prisma.blogPost.findFirst({
        where: { slug, NOT: { id } },
        select: { id: true },
    });
    if (slugClash) return { ok: false, error: "Ese slug ya está en uso por otro post." };

    const previous = await prisma.blogPost.findUnique({ where: { id } });
    const wasPublished = previous?.isPublished ?? false;

    await prisma.blogPost.update({
        where: { id },
        data: {
            slug,
            title,
            excerpt,
            content,
            coverImage: coverImage || null,
            isPublished,
            publishedAt: isPublished && !wasPublished
                ? new Date()
                : isPublished
                ? previous?.publishedAt ?? new Date()
                : null,
        },
    });

    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    if (previous && previous.slug !== slug) revalidatePath(`/blog/${previous.slug}`);
    revalidatePath("/admin/blog");
    revalidatePath(`/admin/blog/${id}`);
    return { ok: true };
}

export async function toggleBlogPostPublished(id: string) {
    await requireAdmin();
    const post = await prisma.blogPost.findUnique({ where: { id } });
    if (!post) return { ok: false, error: "Post no encontrado." };

    const next = !post.isPublished;
    await prisma.blogPost.update({
        where: { id },
        data: {
            isPublished: next,
            publishedAt: next ? post.publishedAt ?? new Date() : null,
        },
    });

    revalidatePath("/blog");
    revalidatePath(`/blog/${post.slug}`);
    revalidatePath("/admin/blog");
    revalidatePath(`/admin/blog/${id}`);
    return { ok: true };
}

export async function deleteBlogPost(id: string) {
    await requireAdmin();
    const post = await prisma.blogPost.findUnique({ where: { id } });
    if (!post) return { ok: false };
    await prisma.blogPost.delete({ where: { id } });
    revalidatePath("/blog");
    revalidatePath(`/blog/${post.slug}`);
    revalidatePath("/admin/blog");
    redirect("/admin/blog");
}

// ============================================================
// Session
// ============================================================

export async function loginAction(_prev: { error?: string } | undefined, formData: FormData) {
    try {
        await signIn("credentials", {
            email: formData.get("email"),
            password: formData.get("password"),
            redirectTo: (formData.get("from") as string) || "/admin",
        });
        return {};
    } catch (err) {
        const e = err as Error & { type?: string };
        // NextAuth uses thrown redirects on success; rethrow those.
        if (e.message?.includes("NEXT_REDIRECT")) throw err;
        if (e.type === "CredentialsSignin" || e.message?.includes("CredentialsSignin")) {
            return { error: "Credenciales incorrectas." };
        }
        return { error: "No hemos podido iniciar sesión. Inténtalo de nuevo." };
    }
}

export async function logoutAction() {
    await signOut({ redirectTo: "/" });
}

// ============================================================
// Waitlist
// ============================================================

export type WaitlistState = {
    ok?: boolean;
    error?: string;
    fieldErrors?: Record<string, string[]>;
};

export async function createPublicWaitlistEntry(
    _prev: WaitlistState | undefined,
    formData: FormData
): Promise<WaitlistState> {
    const parsed = waitlistEntrySchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        service: formData.get("service"),
        earliestDate: formData.get("earliestDate") || null,
        latestDate: formData.get("latestDate") || null,
        notes: formData.get("notes") ?? "",
        rgpd: formData.get("rgpd"),
    });

    if (!parsed.success) {
        return {
            ok: false,
            error: "Revisa los campos marcados.",
            fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
        };
    }

    const data = parsed.data;
    await prisma.waitlistEntry.create({
        data: {
            name: data.name,
            email: data.email,
            phone: data.phone,
            service: data.service,
            earliestDate: data.earliestDate ?? null,
            latestDate: data.latestDate ?? null,
            notes: (data.notes || "") || null,
        },
    });

    revalidatePath("/admin/lista-espera");
    return { ok: true };
}

export async function deleteWaitlistEntry(id: string) {
    await requireAdmin();
    await prisma.waitlistEntry.delete({ where: { id } }).catch(() => null);
    revalidatePath("/admin/lista-espera");
    return { ok: true };
}

export async function resetWaitlistNotified(id: string) {
    await requireAdmin();
    await prisma.waitlistEntry.update({
        where: { id },
        data: { notifiedAt: null, proposedDate: null, proposalToken: null, proposalStatus: null },
    }).catch(() => null);
    revalidatePath("/admin/lista-espera");
    return { ok: true };
}

// Admin already coordinated with the client (by phone, WhatsApp…) and wants
// to log the appointment directly. Creates a CONFIRMED appointment, marks the
// waitlist entry as converted, and removes it from the active queue.
export async function convertWaitlistToAppointment(id: string, dateTimeIso: string) {
    await requireAdmin();
    const dt = new Date(dateTimeIso);
    if (Number.isNaN(dt.getTime()) || dt.getTime() <= Date.now()) {
        return { ok: false, error: "Fecha no válida o ya pasada." };
    }
    const entry = await prisma.waitlistEntry.findUnique({ where: { id } });
    if (!entry) return { ok: false, error: "Entrada no encontrada." };

    const created = await prisma.appointment.create({
        data: {
            name: entry.name,
            email: entry.email,
            phone: entry.phone,
            service: entry.service,
            preferredDate: dt,
            message: entry.notes,
            status: "CONFIRMED",
        },
    });

    await prisma.waitlistEntry.update({
        where: { id },
        data: {
            convertedToId: created.id,
            notifiedAt: entry.notifiedAt ?? new Date(),
            proposalStatus: "ACCEPTED",
        },
    });

    // Send the confirmation email to the client.
    await notifyClientStatusChange(created).catch(() => {});

    revalidatePath("/admin");
    revalidatePath("/admin/citas");
    revalidatePath("/admin/calendario");
    revalidatePath("/admin/lista-espera");
    return { ok: true, appointmentId: created.id };
}

// Sends the client a proposal email with accept/reject links. The entry stays
// in the waitlist with proposalStatus="PENDING" until the client responds.
export async function proposeWaitlistDate(id: string, dateTimeIso: string) {
    await requireAdmin();
    const parsed = waitlistProposalSchema.safeParse({ proposedDate: dateTimeIso });
    if (!parsed.success) {
        const first = parsed.error.flatten().fieldErrors.proposedDate?.[0] ?? "Fecha no válida.";
        return { ok: false, error: first };
    }
    const entry = await prisma.waitlistEntry.findUnique({ where: { id } });
    if (!entry) return { ok: false, error: "Entrada no encontrada." };

    const token = randomBytes(24).toString("hex");
    const updated = await prisma.waitlistEntry.update({
        where: { id },
        data: {
            proposedDate: parsed.data.proposedDate,
            proposalToken: token,
            proposalStatus: "PENDING",
            notifiedAt: new Date(),
        },
    });

    const base = siteBaseUrl();
    const acceptUrl = `${base}/lista-espera/propuesta/${token}?action=accept`;
    const rejectUrl = `${base}/lista-espera/propuesta/${token}?action=reject`;

    await notifyWaitlistProposal({
        to: updated.email,
        customerName: updated.name,
        service: updated.service,
        proposedDate: parsed.data.proposedDate,
        acceptUrl,
        rejectUrl,
    });

    revalidatePath("/admin/lista-espera");
    return { ok: true };
}

// Public — no auth. Client clicks the accept link in their email.
// Returns the same shape regardless of outcome so the public page can render
// a friendly state for already-accepted / expired / unknown tokens.
export async function acceptWaitlistProposalByToken(token: string) {
    if (!token || token.length < 16) return { ok: false, error: "Enlace no válido." };
    const entry = await prisma.waitlistEntry.findUnique({ where: { proposalToken: token } });
    if (!entry) return { ok: false, error: "Esta propuesta ya no está disponible." };
    if (entry.proposalStatus !== "PENDING") {
        return { ok: false, error: "Esta propuesta ya ha sido respondida." };
    }
    if (!entry.proposedDate || entry.proposedDate.getTime() <= Date.now()) {
        return { ok: false, error: "La fecha propuesta ha caducado. Contacta con nosotros." };
    }

    const created = await prisma.appointment.create({
        data: {
            name: entry.name,
            email: entry.email,
            phone: entry.phone,
            service: entry.service,
            preferredDate: entry.proposedDate,
            message: entry.notes,
            status: "CONFIRMED",
        },
    });

    await prisma.waitlistEntry.update({
        where: { id: entry.id },
        data: {
            convertedToId: created.id,
            proposalStatus: "ACCEPTED",
        },
    });

    await notifyClientStatusChange(created).catch(() => {});

    revalidatePath("/admin");
    revalidatePath("/admin/citas");
    revalidatePath("/admin/calendario");
    revalidatePath("/admin/lista-espera");

    return { ok: true, scheduledFor: entry.proposedDate };
}

export async function rejectWaitlistProposalByToken(token: string) {
    if (!token || token.length < 16) return { ok: false, error: "Enlace no válido." };
    const entry = await prisma.waitlistEntry.findUnique({ where: { proposalToken: token } });
    if (!entry) return { ok: false, error: "Esta propuesta ya no está disponible." };
    if (entry.proposalStatus !== "PENDING") {
        return { ok: false, error: "Esta propuesta ya ha sido respondida." };
    }

    await prisma.waitlistEntry.update({
        where: { id: entry.id },
        data: {
            proposalStatus: "REJECTED",
            // Clear proposed date so admin can propose another one cleanly.
            proposedDate: null,
        },
    });

    revalidatePath("/admin/lista-espera");
    return { ok: true };
}

// Look up the next non-notified waitlist entry that fits the freed slot
// (same service, freedSlot within [earliestDate, latestDate] if defined).
// Mark it as notified and email them. We notify just one entry per cancellation
// to avoid double-booking competition; staff can reset the flag from /admin/lista-espera.
async function notifyNextWaitlistFor(service: string, freedSlot: Date) {
    const candidates = await prisma.waitlistEntry.findMany({
        where: {
            service,
            notifiedAt: null,
            AND: [
                {
                    OR: [
                        { earliestDate: null },
                        { earliestDate: { lte: freedSlot } },
                    ],
                },
                {
                    OR: [
                        { latestDate: null },
                        { latestDate: { gte: freedSlot } },
                    ],
                },
            ],
        },
        orderBy: { createdAt: "asc" },
        take: 1,
    });

    const next = candidates[0];
    if (!next) return;

    const sent = await notifyWaitlistSlotAvailable(
        { name: next.name, email: next.email, service: next.service },
        freedSlot
    );

    await prisma.waitlistEntry.update({
        where: { id: next.id },
        data: { notifiedAt: new Date() },
    });

    return sent;
}

// ============================================================
// Copilot (Claude) — patient summary, follow-up email, continuity plan
// ============================================================

export type CopilotResult = { ok: true; text: string } | { ok: false; error: string };

async function runCopilot(mode: CopilotMode, appointmentId: string, patientEmail: string): Promise<CopilotResult> {
    await requireAdmin();

    if (!process.env.ANTHROPIC_API_KEY) {
        return { ok: false, error: "Copiloto no configurado. Define ANTHROPIC_API_KEY en el servidor." };
    }

    // Summary uses the full patient history; follow-up and continuity focus on
    // the specific appointment (but still pull a tiny window of prior visits
    // so the model has context for the SOAP note).
    let ctxText: string;
    if (mode === "summary") {
        const appts = await prisma.appointment.findMany({
            where: { email: patientEmail },
            orderBy: { preferredDate: "desc" },
            include: {
                therapist: { select: { name: true } },
                note: true,
            },
            take: 20,
        });
        if (appts.length === 0) {
            return { ok: false, error: "No hay historial para este paciente." };
        }
        ctxText = renderPatientContext({
            name: appts[0].name,
            appointments: appts.map(a => ({
                service: a.service,
                preferredDate: a.preferredDate,
                status: a.status,
                therapistName: a.therapist?.name ?? null,
                adminNotes: a.adminNotes,
                message: a.message,
                note: a.note,
            })),
        });
    } else {
        const appt = await prisma.appointment.findUnique({
            where: { id: appointmentId },
            include: {
                therapist: { select: { name: true } },
                note: true,
            },
        });
        if (!appt) return { ok: false, error: "Cita no encontrada." };
        if (mode === "continuity" && !appt.note) {
            return { ok: false, error: "Esta cita no tiene nota clínica. Crea una nota SOAP antes de pedir el plan." };
        }
        const prior = await prisma.appointment.findMany({
            where: {
                email: appt.email,
                id: { not: appt.id },
            },
            orderBy: { preferredDate: "desc" },
            include: { note: true },
            take: 3,
        });
        ctxText = renderPatientContext({
            name: appt.name,
            appointments: [
                {
                    service: appt.service,
                    preferredDate: appt.preferredDate,
                    status: appt.status,
                    therapistName: appt.therapist?.name ?? null,
                    adminNotes: appt.adminNotes,
                    message: appt.message,
                    note: appt.note,
                },
                ...prior.map(p => ({
                    service: p.service,
                    preferredDate: p.preferredDate,
                    status: p.status,
                    therapistName: null,
                    adminNotes: p.adminNotes,
                    message: p.message,
                    note: p.note,
                })),
            ],
        });
    }

    try {
        const client = new Anthropic();
        const response = await client.messages.create({
            model: COPILOT_MODEL,
            max_tokens: 800,
            system: systemPromptBlocks(),
            messages: [{ role: "user", content: userInstruction(mode, ctxText) }],
        });
        const text = response.content
            .filter((b): b is Anthropic.TextBlock => b.type === "text")
            .map(b => b.text)
            .join("\n")
            .trim();
        if (!text) return { ok: false, error: "El modelo devolvió una respuesta vacía." };
        return { ok: true, text };
    } catch (err) {
        console.error("[copilot] error:", err);
        const message = err instanceof Error ? err.message : "Error inesperado del copiloto.";
        return { ok: false, error: message };
    }
}

export async function summarizePatientHistory(_data: FormData): Promise<CopilotResult> {
    const email = String(_data.get("patientEmail") ?? "");
    if (!email) return { ok: false, error: "Falta el email del paciente." };
    return runCopilot("summary", "", email);
}

export async function draftFollowUpEmail(_data: FormData): Promise<CopilotResult> {
    const appointmentId = String(_data.get("appointmentId") ?? "");
    const email = String(_data.get("patientEmail") ?? "");
    if (!appointmentId || !email) return { ok: false, error: "Faltan datos de la cita." };
    return runCopilot("follow-up", appointmentId, email);
}

export async function suggestContinuityPlan(_data: FormData): Promise<CopilotResult> {
    const appointmentId = String(_data.get("appointmentId") ?? "");
    const email = String(_data.get("patientEmail") ?? "");
    if (!appointmentId || !email) return { ok: false, error: "Faltan datos de la cita." };
    return runCopilot("continuity", appointmentId, email);
}

// ============================================================
// Invoicing — Issuer settings (singleton id=1)
// ============================================================

export async function updateIssuerSettings(formData: FormData) {
    await requireAdmin();
    const parsed = issuerSettingsSchema.safeParse({
        name: formData.get("name"),
        nif: formData.get("nif"),
        address: formData.get("address"),
        postalCode: formData.get("postalCode"),
        city: formData.get("city"),
        province: formData.get("province"),
        country: formData.get("country") ?? "ES",
        email: formData.get("email") ?? "",
        phone: formData.get("phone") ?? "",
        verifactuProduction: formData.get("verifactuProduction") ?? false,
    });
    if (!parsed.success) {
        const first = Object.entries(parsed.error.flatten().fieldErrors)
            .map(([f, errs]) => `${f}: ${errs?.[0]}`)
            .join(" · ");
        return { ok: false, error: first || "Datos no válidos." };
    }
    const data = {
        ...parsed.data,
        nif: parsed.data.nif.toUpperCase(),
        email: parsed.data.email || null,
        phone: parsed.data.phone || null,
    };
    await prisma.issuerSettings.upsert({
        where: { id: 1 },
        update: data,
        create: { id: 1, ...data },
    });
    revalidatePath("/admin/configuracion");
    revalidatePath("/admin/facturas");
    return { ok: true };
}

// ============================================================
// Invoicing — Series
// ============================================================

export async function createInvoiceSeries(formData: FormData) {
    await requireAdmin();
    const parsed = invoiceSeriesSchema.safeParse({
        code: formData.get("code"),
        description: formData.get("description") ?? "",
        nextNumber: formData.get("nextNumber") ?? 1,
        isDefault: formData.get("isDefault") ?? false,
    });
    if (!parsed.success) {
        const first = Object.entries(parsed.error.flatten().fieldErrors)
            .map(([f, errs]) => `${f}: ${errs?.[0]}`)
            .join(" · ");
        return { ok: false, error: first || "Datos no válidos." };
    }
    const exists = await prisma.invoiceSeries.findUnique({ where: { code: parsed.data.code } });
    if (exists) return { ok: false, error: "Ya existe una serie con ese código." };

    if (parsed.data.isDefault) {
        await prisma.invoiceSeries.updateMany({ data: { isDefault: false } });
    }
    await prisma.invoiceSeries.create({
        data: {
            code: parsed.data.code,
            description: parsed.data.description || null,
            nextNumber: parsed.data.nextNumber,
            isDefault: parsed.data.isDefault,
        },
    });
    revalidatePath("/admin/configuracion");
    return { ok: true };
}

export async function deleteInvoiceSeries(id: string) {
    await requireAdmin();
    const used = await prisma.invoice.count({ where: { seriesId: id } });
    if (used > 0) return { ok: false, error: "No puedes borrar una serie con facturas emitidas." };
    await prisma.invoiceSeries.delete({ where: { id } }).catch(() => null);
    revalidatePath("/admin/configuracion");
    return { ok: true };
}

export async function setDefaultSeries(id: string) {
    await requireAdmin();
    await prisma.$transaction([
        prisma.invoiceSeries.updateMany({ data: { isDefault: false } }),
        prisma.invoiceSeries.update({ where: { id }, data: { isDefault: true } }),
    ]);
    revalidatePath("/admin/configuracion");
    return { ok: true };
}

// ============================================================
// Invoicing — Invoices
// ============================================================

// Parse the line items from the FormData. The new-invoice form serializes
// lines as JSON in a hidden field to keep the action simple.
function readInvoicePayload(formData: FormData) {
    const rawLines = formData.get("linesJson");
    let lines: unknown = [];
    if (typeof rawLines === "string" && rawLines.trim()) {
        try {
            lines = JSON.parse(rawLines);
        } catch {
            lines = [];
        }
    }
    return invoiceDraftSchema.safeParse({
        seriesId: formData.get("seriesId"),
        kind: (formData.get("kind") as InvoiceKindValue) || "ORDINARY",
        customerName: formData.get("customerName"),
        customerNif: formData.get("customerNif") ?? "",
        customerEmail: formData.get("customerEmail") ?? "",
        customerAddress: formData.get("customerAddress") ?? "",
        vatExemptReason: formData.get("vatExemptReason") ?? "",
        notes: formData.get("notes") ?? "",
        appointmentId: formData.get("appointmentId") ?? "",
        rectifiesId: formData.get("rectifiesId") ?? "",
        lines,
    });
}

export async function createInvoiceDraft(formData: FormData) {
    await requireAdmin();
    const parsed = readInvoicePayload(formData);
    if (!parsed.success) {
        const first = Object.entries(parsed.error.flatten().fieldErrors)
            .map(([f, errs]) => `${f}: ${Array.isArray(errs) ? errs[0] : errs}`)
            .join(" · ");
        return { ok: false, error: first || "Datos no válidos." };
    }

    const data = parsed.data;
    const series = await prisma.invoiceSeries.findUnique({ where: { id: data.seriesId } });
    if (!series) return { ok: false, error: "Serie no encontrada." };

    const lineRows = data.lines.map(l => {
        const { lineTotalCents, vatCents } = computeLine(l.quantity, l.unitPriceCents, l.vatRatePct);
        return { ...l, lineTotalCents, vatCents };
    });
    const totals = sumTotals(lineRows);

    const draft = await prisma.invoice.create({
        data: {
            seriesId: series.id,
            number: null, // assigned at issue time
            fullNumber: `DRAFT-${Date.now()}`, // unique placeholder
            kind: data.kind,
            status: "DRAFT",
            customerName: data.customerName,
            customerNif: data.customerNif || null,
            customerEmail: data.customerEmail || null,
            customerAddress: data.customerAddress || null,
            subtotalCents: totals.subtotalCents,
            vatCents: totals.vatCents,
            totalCents: totals.totalCents,
            vatExemptReason: data.vatExemptReason || null,
            notes: data.notes || null,
            appointmentId: data.appointmentId || null,
            rectifiesId: data.rectifiesId || null,
            lines: {
                create: lineRows.map(l => ({
                    description: l.description,
                    quantity: l.quantity,
                    unitPriceCents: l.unitPriceCents,
                    vatRatePct: l.vatRatePct,
                    lineTotalCents: l.lineTotalCents,
                    vatCents: l.vatCents,
                })),
            },
        },
    });

    revalidatePath("/admin/facturas");
    redirect(`/admin/facturas/${draft.id}`);
}

export async function updateInvoiceDraft(id: string, formData: FormData) {
    await requireAdmin();
    const current = await prisma.invoice.findUnique({ where: { id } });
    if (!current) return { ok: false, error: "Factura no encontrada." };
    if (current.status !== "DRAFT") return { ok: false, error: "Solo se pueden editar borradores." };

    const parsed = readInvoicePayload(formData);
    if (!parsed.success) {
        const first = Object.entries(parsed.error.flatten().fieldErrors)
            .map(([f, errs]) => `${f}: ${Array.isArray(errs) ? errs[0] : errs}`)
            .join(" · ");
        return { ok: false, error: first || "Datos no válidos." };
    }

    const data = parsed.data;
    const lineRows = data.lines.map(l => {
        const { lineTotalCents, vatCents } = computeLine(l.quantity, l.unitPriceCents, l.vatRatePct);
        return { ...l, lineTotalCents, vatCents };
    });
    const totals = sumTotals(lineRows);

    await prisma.$transaction([
        prisma.invoiceLine.deleteMany({ where: { invoiceId: id } }),
        prisma.invoice.update({
            where: { id },
            data: {
                seriesId: data.seriesId,
                kind: data.kind,
                customerName: data.customerName,
                customerNif: data.customerNif || null,
                customerEmail: data.customerEmail || null,
                customerAddress: data.customerAddress || null,
                vatExemptReason: data.vatExemptReason || null,
                notes: data.notes || null,
                appointmentId: data.appointmentId || null,
                rectifiesId: data.rectifiesId || null,
                subtotalCents: totals.subtotalCents,
                vatCents: totals.vatCents,
                totalCents: totals.totalCents,
                lines: {
                    create: lineRows.map(l => ({
                        description: l.description,
                        quantity: l.quantity,
                        unitPriceCents: l.unitPriceCents,
                        vatRatePct: l.vatRatePct,
                        lineTotalCents: l.lineTotalCents,
                        vatCents: l.vatCents,
                    })),
                },
            },
        }),
    ]);

    revalidatePath("/admin/facturas");
    revalidatePath(`/admin/facturas/${id}`);
    return { ok: true };
}

// Lock the draft: assign sequential number, compute hash chain link, mark ISSUED.
// If it's a RECTIFICATIVA, also flips the original to RECTIFIED.
export async function issueInvoice(id: string) {
    await requireAdmin();

    const issuer = await prisma.issuerSettings.findUnique({ where: { id: 1 } });
    if (!issuer || !issuer.nif) {
        return { ok: false, error: "Configura los datos fiscales del emisor antes de emitir." };
    }

    const result = await prisma.$transaction(async tx => {
        const invoice = await tx.invoice.findUnique({ where: { id } });
        if (!invoice) throw new Error("Factura no encontrada.");
        if (invoice.status !== "DRAFT") throw new Error("Solo se pueden emitir borradores.");

        // Reserve next number for this series.
        const series = await tx.invoiceSeries.update({
            where: { id: invoice.seriesId },
            data: { nextNumber: { increment: 1 } },
        });
        const assignedNumber = series.nextNumber - 1;
        const fullNumber = formatFullNumber(series.code, assignedNumber);

        // Find the latest issued invoice across all series for hash chaining.
        const last = await tx.invoice.findFirst({
            where: { status: { in: ["ISSUED", "RECTIFIED"] }, issuedAt: { not: null } },
            orderBy: { issuedAt: "desc" },
            select: { hash: true },
        });
        const hashPrev = last?.hash ?? "";

        const issuedAt = new Date();
        const hash = computeInvoiceHash({
            issuerNif: issuer.nif,
            fullNumber,
            issueDate: invoice.issueDate,
            kind: invoice.kind,
            vatCents: invoice.vatCents,
            totalCents: invoice.totalCents,
            hashPrev,
            generatedAt: issuedAt,
        });

        const updated = await tx.invoice.update({
            where: { id },
            data: {
                number: assignedNumber,
                fullNumber,
                status: "ISSUED",
                hashPrev,
                hash,
                issuedAt,
            },
        });

        // If this is a rectificative, mark the original as RECTIFIED.
        if (updated.kind === "RECTIFICATIVA" && updated.rectifiesId) {
            await tx.invoice.update({
                where: { id: updated.rectifiesId },
                data: { status: "RECTIFIED" },
            });
        }

        return updated;
    }).catch((err: Error) => ({ ok: false as const, error: err.message }));

    if ("ok" in result && result.ok === false) return result;

    revalidatePath("/admin/facturas");
    revalidatePath(`/admin/facturas/${id}`);
    if ("rectifiesId" in result && result.rectifiesId) {
        revalidatePath(`/admin/facturas/${result.rectifiesId}`);
    }
    return { ok: true };
}

// Creates a RECTIFICATIVA draft that, once issued, marks the original as RECTIFIED.
export async function startRectification(originalId: string) {
    await requireAdmin();
    const original = await prisma.invoice.findUnique({
        where: { id: originalId },
        include: { lines: true },
    });
    if (!original) return { ok: false, error: "Factura no encontrada." };
    if (original.status !== "ISSUED") return { ok: false, error: "Solo se pueden rectificar facturas emitidas." };

    // Find or create a rectificative series ("R" + year of the original)
    const year = original.issueDate.getFullYear();
    const code = `R${year}`;
    const series = await prisma.invoiceSeries.upsert({
        where: { code },
        update: {},
        create: { code, description: "Rectificativas " + year },
    });

    const draft = await prisma.invoice.create({
        data: {
            seriesId: series.id,
            number: null,
            fullNumber: `DRAFT-${Date.now()}`,
            kind: "RECTIFICATIVA",
            status: "DRAFT",
            customerName: original.customerName,
            customerNif: original.customerNif,
            customerEmail: original.customerEmail,
            customerAddress: original.customerAddress,
            vatExemptReason: original.vatExemptReason,
            notes: `Rectificativa de ${original.fullNumber}. Motivo: __indicar__`,
            rectifiesId: original.id,
            // Lines copied negated so totals invert by default. Edit before issuing.
            subtotalCents: -original.subtotalCents,
            vatCents: -original.vatCents,
            totalCents: -original.totalCents,
            lines: {
                create: original.lines.map(l => ({
                    description: `[Rectifica] ${l.description}`,
                    quantity: l.quantity,
                    unitPriceCents: -l.unitPriceCents,
                    vatRatePct: l.vatRatePct,
                    lineTotalCents: -l.lineTotalCents,
                    vatCents: -l.vatCents,
                })),
            },
        },
    });

    revalidatePath("/admin/facturas");
    redirect(`/admin/facturas/${draft.id}`);
}

export async function deleteInvoice(id: string) {
    await requireAdmin();
    const invoice = await prisma.invoice.findUnique({ where: { id } });
    if (!invoice) return { ok: false };
    if (invoice.status !== "DRAFT") {
        return { ok: false, error: "Solo se pueden borrar borradores. Una factura emitida se anula con una rectificativa." };
    }
    await prisma.invoice.delete({ where: { id } });
    revalidatePath("/admin/facturas");
    redirect("/admin/facturas");
}

// Create a draft from a completed appointment, pre-filling customer + 1 line.
export async function generateInvoiceFromAppointment(appointmentId: string) {
    await requireAdmin();
    const appt = await prisma.appointment.findUnique({ where: { id: appointmentId } });
    if (!appt) return { ok: false, error: "Cita no encontrada." };

    const series = await prisma.invoiceSeries.findFirst({
        where: { isDefault: true },
    }) ?? await prisma.invoiceSeries.findFirst({ orderBy: { createdAt: "asc" } });

    if (!series) {
        return { ok: false, error: "Crea al menos una serie de facturación en /admin/configuracion." };
    }

    const draft = await prisma.invoice.create({
        data: {
            seriesId: series.id,
            number: 0,
            fullNumber: `DRAFT-${Date.now()}`,
            kind: "SIMPLIFIED",
            status: "DRAFT",
            customerName: appt.name,
            customerEmail: appt.email,
            vatExemptReason: "Art. 20.Uno.3 LIVA (servicios de asistencia sanitaria)",
            appointmentId: appt.id,
            subtotalCents: 0,
            vatCents: 0,
            totalCents: 0,
            lines: {
                create: [
                    {
                        description: `Sesión de ${appt.service}`,
                        quantity: 1,
                        unitPriceCents: 0,
                        vatRatePct: 0,
                        lineTotalCents: 0,
                        vatCents: 0,
                    },
                ],
            },
        },
    });

    revalidatePath("/admin/facturas");
    redirect(`/admin/facturas/${draft.id}`);
}

// Send the invoice PDF to the customer via Resend.
// Lazy-loaded so server bundles for unrelated routes stay small.
export async function emailInvoiceToCustomer(id: string) {
    await requireAdmin();
    const invoice = await prisma.invoice.findUnique({ where: { id } });
    if (!invoice) return { ok: false, error: "Factura no encontrada." };
    if (invoice.status !== "ISSUED" && invoice.status !== "RECTIFIED") {
        return { ok: false, error: "Solo se envían facturas emitidas." };
    }
    if (!invoice.customerEmail) return { ok: false, error: "La factura no tiene email de cliente." };

    const { renderInvoicePdfBuffer } = await import("@/lib/pdf/render");
    const { notifyClientInvoice } = await import("@/lib/email");
    const pdfBuffer = await renderInvoicePdfBuffer(invoice.id);
    const result = await notifyClientInvoice({
        to: invoice.customerEmail,
        customerName: invoice.customerName,
        fullNumber: invoice.fullNumber,
        pdfBuffer,
    });
    return result.ok ? { ok: true } : { ok: false, error: "No se pudo enviar el email." };
}

