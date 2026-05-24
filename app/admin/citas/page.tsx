import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import Filters from "@/components/admin/Filters";
import AppointmentRow from "@/components/admin/AppointmentRow";
import AppointmentCard from "@/components/admin/AppointmentCard";
import { APPOINTMENT_STATUSES, type AppointmentStatusValue } from "@/lib/validators";

type SearchParams = Promise<{ status?: string; q?: string; range?: string; therapist?: string }>;

function startOfDay(d = new Date()) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function endOfDay(d = new Date())   { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; }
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

export default async function CitasListPage({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams;
    const where: Prisma.AppointmentWhereInput = {};

    if (sp.status && (APPOINTMENT_STATUSES as readonly string[]).includes(sp.status)) {
        where.status = sp.status as AppointmentStatusValue;
    }

    if (sp.q?.trim()) {
        const q = sp.q.trim();
        where.OR = [
            { name:  { contains: q } },
            { email: { contains: q } },
            { phone: { contains: q } },
        ];
    }

    const now = new Date();
    if (sp.range === "TODAY")    where.preferredDate = { gte: startOfDay(now), lte: endOfDay(now) };
    if (sp.range === "WEEK")     where.preferredDate = { gte: startOfWeek(now), lte: endOfWeek(now) };
    if (sp.range === "UPCOMING") where.preferredDate = { gte: now };
    if (sp.range === "PAST")     where.preferredDate = { lt: now };

    if (sp.therapist === "UNASSIGNED") where.therapistId = null;
    else if (sp.therapist)             where.therapistId = sp.therapist;

    const [appointments, therapists] = await Promise.all([
        prisma.appointment.findMany({
            where,
            orderBy: { preferredDate: "asc" },
            take: 100,
            include: { therapist: { select: { name: true, color: true } } },
        }),
        prisma.therapist.findMany({
            where: { isActive: true },
            select: { id: true, name: true, color: true },
            orderBy: { name: "asc" },
        }),
    ]);

    return (
        <div className="grid gap-6">
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="headline text-base md:text-lg uppercase text-night-900">Citas</h1>
                    <p className="text-ink-500 text-sm">{appointments.length} resultados</p>
                </div>
                <Link href="/admin/citas/nueva" className="btn btn-primary btn-sm">+ Nueva cita</Link>
            </header>

            <Filters therapists={therapists} />

            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                {appointments.length === 0 ? (
                    <div className="p-10 text-center text-ink-400">
                        No hay citas con esos filtros.
                    </div>
                ) : (
                    <>
                        {/* Mobile + tablet: card list */}
                        <ul className="lg:hidden divide-y divide-gray-100">
                            {appointments.map(a => (
                                <AppointmentCard
                                    key={a.id}
                                    appt={{
                                        id: a.id,
                                        name: a.name,
                                        email: a.email,
                                        phone: a.phone,
                                        service: a.service,
                                        preferredDate: a.preferredDate.toISOString(),
                                        status: a.status as AppointmentStatusValue,
                                        therapist: a.therapist,
                                    }}
                                />
                            ))}
                        </ul>

                        {/* Desktop: table */}
                        <div className="hidden lg:block overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-cream text-left text-xs uppercase tracking-wider text-ink-400">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">Paciente</th>
                                        <th className="px-4 py-3 font-semibold">Servicio</th>
                                        <th className="px-4 py-3 font-semibold">Fecha</th>
                                        <th className="px-4 py-3 font-semibold">Fisio</th>
                                        <th className="px-4 py-3 font-semibold">Estado</th>
                                        <th className="px-4 py-3 font-semibold text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.map(a => (
                                        <AppointmentRow
                                            key={a.id}
                                            appt={{
                                                id: a.id,
                                                name: a.name,
                                                email: a.email,
                                                phone: a.phone,
                                                service: a.service,
                                                preferredDate: a.preferredDate.toISOString(),
                                                status: a.status as AppointmentStatusValue,
                                                therapist: a.therapist,
                                            }}
                                        />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
