import Link from "next/link";
import { prisma } from "@/lib/prisma";
import TodayAgenda, { type AgendaItem } from "@/components/admin/TodayAgenda";
import ActionItems, { type ActionItem } from "@/components/admin/ActionItems";
import TaskList, { type TaskListItem } from "@/components/admin/TaskList";
import KpiCards from "@/components/admin/KpiCards";
import type { AppointmentStatusValue } from "@/lib/validators";

const dayFmt = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Europe/Madrid",
});
const hourFmt = new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Madrid",
});
const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
});

function startOfDay(d = new Date()) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
}
function endOfDay(d = new Date()) {
    const x = new Date(d);
    x.setHours(23, 59, 59, 999);
    return x;
}
function startOfWeek(d = new Date()) {
    const x = startOfDay(d);
    const day = (x.getDay() + 6) % 7;
    x.setDate(x.getDate() - day);
    return x;
}
function endOfWeek(d = new Date()) {
    const s = startOfWeek(d);
    const e = new Date(s);
    e.setDate(s.getDate() + 6);
    return endOfDay(e);
}
function startOfMonth(d = new Date()) {
    const x = startOfDay(d);
    x.setDate(1);
    return x;
}

export default async function AdminHome() {
    const now = new Date();
    const sod = startOfDay(now);
    const eod = endOfDay(now);

    const [
        todayList,
        nextUpcoming,
        pendingList,
        waitlistPending,
        recentRequests,
        todayTasks,
        weekCount,
        monthCount,
        totalCount,
    ] = await Promise.all([
        prisma.appointment.findMany({
            where: { preferredDate: { gte: sod, lte: eod } },
            orderBy: { preferredDate: "asc" },
            include: { therapist: { select: { name: true, color: true } } },
        }),
        prisma.appointment.findFirst({
            where: { preferredDate: { gt: now }, status: { in: ["PENDING", "CONFIRMED"] } },
            orderBy: { preferredDate: "asc" },
        }),
        prisma.appointment.findMany({
            where: { status: "PENDING" },
            orderBy: { preferredDate: "asc" },
            take: 6,
        }),
        prisma.waitlistEntry.findMany({
            where: { notifiedAt: null },
            orderBy: { createdAt: "asc" },
            take: 4,
        }),
        prisma.appointment.findMany({
            orderBy: { createdAt: "desc" },
            take: 4,
        }),
        prisma.task.findMany({
            where: {
                completed: false,
                OR: [{ dueDate: null }, { dueDate: { lte: eod } }],
            },
            orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
            take: 6,
        }),
        prisma.appointment.count({
            where: { preferredDate: { gte: startOfWeek(now), lte: endOfWeek(now) } },
        }),
        prisma.appointment.count({
            where: { preferredDate: { gte: startOfMonth(now), lte: eod } },
        }),
        prisma.appointment.count(),
    ]);

    const agenda: AgendaItem[] = todayList.map(a => ({
        id: a.id,
        name: a.name,
        service: a.service,
        preferredDate: a.preferredDate,
        status: a.status as AppointmentStatusValue,
        therapist: a.therapist,
    }));

    const actions: ActionItem[] = [
        ...pendingList.slice(0, 4).map(a => ({
            id: `appt-${a.id}`,
            label: a.name,
            sub: `${a.service} · ${dateFmt.format(a.preferredDate)}`,
            href: `/admin/citas/${a.id}`,
            accent: "pending" as const,
        })),
        ...waitlistPending.map(w => ({
            id: `wl-${w.id}`,
            label: w.name,
            sub: `${w.service} · apuntada ${dateFmt.format(w.createdAt)}`,
            href: `/admin/lista-espera`,
            accent: "waitlist" as const,
        })),
    ];

    const taskItems: TaskListItem[] = todayTasks.map(t => ({
        id: t.id,
        title: t.title,
        description: t.description,
        dueDate: t.dueDate ? t.dueDate.toISOString() : null,
        completed: t.completed,
        patientEmail: t.patientEmail,
    }));

    const todayDateLabel = dayFmt.format(now);
    const nextLabel = nextUpcoming
        ? `${hourFmt.format(nextUpcoming.preferredDate)} · ${nextUpcoming.name.split(" ")[0]}`
        : "—";

    return (
        <div className="grid gap-8">
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <span className="eyebrow-sport">Hoy</span>
                    <h1 className="headline text-2xl md:text-3xl uppercase text-night-900">
                        {todayDateLabel}
                    </h1>
                    <p className="text-ink-500 text-sm mt-1">El estado de la clínica en tiempo real.</p>
                </div>
                <Link href="/admin/citas/nueva" className="btn btn-primary">+ Nueva cita</Link>
            </header>

            <KpiCards
                items={[
                    { label: "Citas hoy", value: todayList.length, hint: "Programadas para hoy", accent: "brand" },
                    { label: "Siguiente", value: nextLabel, hint: nextUpcoming ? nextUpcoming.service : "Sin próximas citas", accent: "mint" },
                    { label: "A confirmar", value: pendingList.length, hint: "Solicitudes pendientes", accent: "amber" },
                    { label: "Lista de espera", value: waitlistPending.length, hint: "Sin avisar", accent: "ink" },
                ]}
            />

            <section>
                <header className="flex items-center justify-between mb-4">
                    <h2 className="headline text-base md:text-lg uppercase text-night-900">Agenda de hoy</h2>
                    <Link href="/admin/calendario" className="text-xs font-bold uppercase tracking-wider text-night-900 hover:text-accent-600 transition">
                        Ver calendario →
                    </Link>
                </header>
                <TodayAgenda items={agenda} now={now} />
            </section>

            <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
                <section className="bg-white border border-ink-900/10 p-6">
                    <header className="flex items-center justify-between mb-4">
                        <h2 className="headline text-sm uppercase text-night-900">Acción requerida</h2>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-ink-500">
                            {actions.length} {actions.length === 1 ? "ítem" : "ítems"}
                        </span>
                    </header>
                    <ActionItems items={actions} />
                </section>

                <section className="bg-white border border-ink-900/10 p-6">
                    <header className="flex items-center justify-between mb-4">
                        <h2 className="headline text-sm uppercase text-night-900">Tareas para hoy</h2>
                        <Link href="/admin/tareas" className="text-xs font-bold uppercase tracking-wider text-night-900 hover:text-accent-600 transition">
                            Ver todas →
                        </Link>
                    </header>
                    <TaskList tasks={taskItems} emptyText="No hay tareas vencidas. ¡Buen trabajo!" />
                </section>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <section className="bg-white border border-ink-900/10 p-6">
                    <header className="flex items-center justify-between mb-4">
                        <h2 className="headline text-sm uppercase text-night-900">Últimas solicitudes</h2>
                        <Link href="/admin/citas" className="text-xs font-bold uppercase tracking-wider text-night-900 hover:text-accent-600 transition">
                            Ver todas →
                        </Link>
                    </header>
                    {recentRequests.length === 0 ? (
                        <p className="text-sm text-ink-400">Aún no hay solicitudes.</p>
                    ) : (
                        <ul className="divide-y divide-ink-900/10">
                            {recentRequests.map(a => (
                                <li key={a.id} className="py-3">
                                    <Link href={`/admin/citas/${a.id}`} className="font-semibold text-ink-900 hover:text-accent-600 transition">
                                        {a.name}
                                    </Link>
                                    <div className="text-xs text-ink-400 mt-0.5">
                                        {a.service} · recibida {dateFmt.format(a.createdAt)}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="bg-white border border-ink-900/10 p-6">
                    <header className="mb-4">
                        <h2 className="headline text-sm uppercase text-night-900">Volumen</h2>
                    </header>
                    <dl className="grid gap-4 grid-cols-3 text-center">
                        <div>
                            <dd className="stat-num text-xl md:text-2xl text-night-900">{weekCount}</dd>
                            <dt className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mt-1">Semana</dt>
                        </div>
                        <div>
                            <dd className="stat-num text-xl md:text-2xl text-night-900">{monthCount}</dd>
                            <dt className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mt-1">Mes</dt>
                        </div>
                        <div>
                            <dd className="stat-num text-xl md:text-2xl text-night-900">{totalCount}</dd>
                            <dt className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mt-1">Total</dt>
                        </div>
                    </dl>
                </section>
            </div>
        </div>
    );
}
