import Link from "next/link";
import { notFound } from "next/navigation";
import { getPatientByEmail } from "@/lib/patients";
import StatusBadge from "@/components/admin/StatusBadge";
import TaskList, { type TaskListItem } from "@/components/admin/TaskList";
import TaskForm from "@/components/admin/TaskForm";
import CopilotPanel from "@/components/admin/CopilotPanel";
import { summarizePatientHistory } from "@/lib/actions";
import type { AppointmentStatusValue } from "@/lib/validators";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
});

export default async function PatientDetailPage({ params }: { params: Promise<{ email: string }> }) {
    const { email: rawEmail } = await params;
    const email = decodeURIComponent(rawEmail);
    const patient = await getPatientByEmail(email);
    if (!patient) notFound();

    const tasks: TaskListItem[] = patient.tasks.map(t => ({
        id: t.id,
        title: t.title,
        description: t.description,
        dueDate: t.dueDate ? t.dueDate.toISOString() : null,
        completed: t.completed,
        patientEmail: t.patientEmail,
    }));

    return (
        <div className="grid gap-6">
            <header>
                <Link href="/admin/pacientes" className="text-sm text-night-900 hover:underline">← Volver a pacientes</Link>
                <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="headline text-base md:text-lg uppercase text-night-900">{patient.name}</h1>
                        <p className="text-ink-500 text-sm">
                            <a href={`mailto:${patient.email}`} className="hover:text-accent-600">{patient.email}</a>
                            {" · "}
                            <a href={`tel:${patient.phone}`} className="hover:text-accent-600">{patient.phone}</a>
                        </p>
                    </div>
                    <Link href="/admin/citas/nueva" className="btn btn-primary btn-sm">+ Nueva cita</Link>
                </div>
            </header>

            <ul className="grid gap-3 grid-cols-2 lg:grid-cols-4">
                <Stat label="Total citas" value={patient.stats.total} />
                <Stat label="Completadas" value={patient.stats.completed} />
                <Stat label="Próximas" value={patient.stats.upcoming} accent="mint" />
                <Stat label="Canceladas" value={patient.stats.cancelled} />
            </ul>

            <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
                <section className="bg-white rounded-2xl border border-gray-100 p-6">
                    <h2 className="headline text-base md:text-lg uppercase text-night-900 mb-4">Historial de citas</h2>
                    <ol className="relative ml-2 border-l-2 border-gray-100">
                        {patient.appointments.map(a => (
                            <li key={a.id} className="pl-6 pb-5 relative">
                                <span
                                    className="absolute -left-[7px] top-1 w-3 h-3 rounded-full ring-4 ring-white"
                                    style={{ background: a.therapist?.color ?? "#4A90C2" }}
                                />
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <Link
                                        href={`/admin/citas/${a.id}`}
                                        className="font-semibold text-ink-900 hover:text-accent-600"
                                    >
                                        {a.service}
                                    </Link>
                                    <StatusBadge status={a.status as AppointmentStatusValue} size="sm" />
                                </div>
                                <p className="text-sm text-ink-500">
                                    {dateFmt.format(a.preferredDate)}
                                    {a.therapist && <> · con {a.therapist.name}</>}
                                </p>
                                {a.message && (
                                    <p className="text-sm text-ink-500 mt-1 italic">“{a.message}”</p>
                                )}
                                {a.adminNotes && (
                                    <p className="text-xs text-ink-400 mt-1 bg-cream p-2 rounded-lg">
                                        <strong>Nota interna:</strong> {a.adminNotes}
                                    </p>
                                )}
                                {a.note && (
                                    <details className="mt-2 bg-cream/40 rounded-lg p-2 text-xs">
                                        <summary className="cursor-pointer font-semibold text-night-900 flex items-center gap-1.5">
                                            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm-2 7V3.5L17.5 9H12Z" />
                                            </svg>
                                            Nota clínica (SOAP)
                                        </summary>
                                        <div className="mt-2 grid gap-1 text-ink-500">
                                            {a.note.subjective && <p><strong className="text-ink-700">S:</strong> {a.note.subjective}</p>}
                                            {a.note.objective &&  <p><strong className="text-ink-700">O:</strong> {a.note.objective}</p>}
                                            {a.note.assessment && <p><strong className="text-ink-700">A:</strong> {a.note.assessment}</p>}
                                            {a.note.plan &&       <p><strong className="text-ink-700">P:</strong> {a.note.plan}</p>}
                                        </div>
                                    </details>
                                )}
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="grid gap-3 content-start">
                    <CopilotPanel
                        title="Resumir historial"
                        description="Genera un resumen narrativo del paciente para ponerse al día rápido."
                        cta="Generar resumen"
                        action={summarizePatientHistory}
                        hiddenFields={{ patientEmail: email }}
                    />

                    <div className="bg-white rounded-2xl border border-gray-100 p-6">
                        <h2 className="headline text-base md:text-lg uppercase text-night-900 mb-3">Tareas y recordatorios</h2>
                        <TaskForm patientEmail={email} compact />
                        <div className="mt-3">
                            <TaskList tasks={tasks} showPatient={false} emptyText="Sin tareas. Añade una arriba." />
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: "mint" }) {
    return (
        <li className={`rounded-2xl border border-gray-100 p-4 ${accent === "mint" ? "bg-mint-50" : "bg-white"}`}>
            <p className="text-xs uppercase tracking-wider text-ink-400">{label}</p>
            <p className={`text-2xl font-display font-extrabold leading-none mt-1 ${accent === "mint" ? "text-mint-600" : "text-ink-900"}`}>
                {value}
            </p>
        </li>
    );
}
