import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AppointmentForm from "@/components/admin/AppointmentForm";
import ClinicalNoteForm from "@/components/admin/ClinicalNoteForm";
import StatusBadge from "@/components/admin/StatusBadge";
import CopilotPanel from "@/components/admin/CopilotPanel";
import GenerateInvoiceButton from "@/components/admin/GenerateInvoiceButton";
import { draftFollowUpEmail, suggestContinuityPlan } from "@/lib/actions";
import type { AppointmentStatusValue } from "@/lib/validators";

function toLocalInputValue(d: Date) {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const longDate = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
});

export default async function AppointmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const [appt, therapists, linkedInvoice] = await Promise.all([
        prisma.appointment.findUnique({
            where: { id },
            include: {
                therapist: true,
                note: true,
            },
        }),
        prisma.therapist.findMany({
            where: { isActive: true },
            select: { id: true, name: true, color: true },
            orderBy: { name: "asc" },
        }),
        prisma.invoice.findFirst({
            where: { appointmentId: id },
            orderBy: { createdAt: "desc" },
            select: { id: true },
        }),
    ]);
    if (!appt) notFound();

    const showNoteSection = appt.status === "COMPLETED" || appt.status === "CONFIRMED" || !!appt.note;
    const showInvoiceCta = appt.status === "COMPLETED";

    return (
        <div className="grid gap-6 max-w-3xl">
            <header>
                <Link href="/admin/citas" className="text-sm text-night-900 hover:underline">← Volver al listado</Link>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="headline text-base md:text-lg uppercase text-night-900">{appt.name}</h1>
                        <p className="text-ink-500 text-sm">
                            {appt.service} · {longDate.format(appt.preferredDate)}
                        </p>
                        {appt.therapist && (
                            <p className="mt-1 text-xs text-ink-500 inline-flex items-center gap-2">
                                <span
                                    className="inline-block w-2 h-2 rounded-full"
                                    style={{ background: appt.therapist.color }}
                                />
                                Asignada a <strong className="text-ink-900">{appt.therapist.name}</strong>
                            </p>
                        )}
                    </div>
                    <StatusBadge status={appt.status as AppointmentStatusValue} />
                </div>
                <p className="mt-1 text-xs text-ink-400">
                    Recibida el {new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Madrid" }).format(appt.createdAt)}
                </p>
            </header>

            <AppointmentForm
                therapists={therapists}
                initial={{
                    id: appt.id,
                    name: appt.name,
                    email: appt.email,
                    phone: appt.phone,
                    service: appt.service,
                    preferredDate: toLocalInputValue(appt.preferredDate),
                    message: appt.message ?? "",
                    status: appt.status as AppointmentStatusValue,
                    adminNotes: appt.adminNotes ?? "",
                    therapistId: appt.therapistId ?? "",
                }}
            />

            {showNoteSection && (
                <ClinicalNoteForm
                    initial={{
                        appointmentId: appt.id,
                        hasNote: !!appt.note,
                        subjective: appt.note?.subjective ?? "",
                        objective: appt.note?.objective ?? "",
                        assessment: appt.note?.assessment ?? "",
                        plan: appt.note?.plan ?? "",
                    }}
                />
            )}

            {showInvoiceCta && (
                <div className="bg-cream rounded-2xl border border-gray-100 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="font-semibold text-ink-900">Facturación</p>
                        <p className="text-sm text-ink-500">
                            La cita está completada. {linkedInvoice ? "Ya hay una factura asociada." : "Puedes generar el borrador de factura."}
                        </p>
                    </div>
                    <GenerateInvoiceButton appointmentId={appt.id} existingInvoiceId={linkedInvoice?.id ?? null} />
                </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
                <CopilotPanel
                    title="Redactar email de seguimiento"
                    description="Borrador editable para enviar al paciente tras la sesión."
                    cta="Generar borrador"
                    action={draftFollowUpEmail}
                    hiddenFields={{ appointmentId: appt.id, patientEmail: appt.email }}
                    accent="brand"
                />
                <CopilotPanel
                    title="Sugerir plan de continuidad"
                    description="A partir de la nota SOAP, propone objetivos para las próximas 2-3 sesiones."
                    cta="Generar plan"
                    action={suggestContinuityPlan}
                    hiddenFields={{ appointmentId: appt.id, patientEmail: appt.email }}
                    accent="mint"
                />
            </div>
        </div>
    );
}
