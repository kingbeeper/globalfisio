import { prisma } from "@/lib/prisma";
import CalendarWeek from "@/components/admin/CalendarWeek";
import type { AppointmentStatusValue } from "@/lib/validators";

type SearchParams = Promise<{ week?: string; therapist?: string }>;

function startOfMonday(d: Date) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    // getDay(): Sun=0, Mon=1, ... Sat=6. We want Mon=0.
    const dayOffset = (x.getDay() + 6) % 7;
    x.setDate(x.getDate() - dayOffset);
    return x;
}

function addDays(d: Date, n: number) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
}

function pad(n: number) { return String(n).padStart(2, "0"); }
function toISODate(d: Date) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }

const displayFmt = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    timeZone: "Europe/Madrid",
});

export default async function CalendarioPage({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams;

    const baseDate = sp.week ? new Date(sp.week) : new Date();
    const weekStart = startOfMonday(Number.isNaN(baseDate.getTime()) ? new Date() : baseDate);
    const weekEnd = addDays(weekStart, 7); // exclusive

    const where: Parameters<typeof prisma.appointment.findMany>[0] = {
        where: {
            preferredDate: { gte: weekStart, lt: weekEnd },
        },
    };

    if (sp.therapist === "UNASSIGNED") {
        where!.where!.therapistId = null;
    } else if (sp.therapist) {
        where!.where!.therapistId = sp.therapist;
    }

    const [appointments, therapists] = await Promise.all([
        prisma.appointment.findMany({
            ...where,
            orderBy: { preferredDate: "asc" },
            include: { therapist: { select: { id: true, name: true, color: true } } },
        }),
        prisma.therapist.findMany({
            where: { isActive: true },
            select: { id: true, name: true, color: true },
            orderBy: { name: "asc" },
        }),
    ]);

    const calendarAppointments = appointments.map(a => ({
        id: a.id,
        name: a.name,
        service: a.service,
        preferredDate: a.preferredDate.toISOString(),
        status: a.status as AppointmentStatusValue,
        therapist: a.therapist,
    }));

    const prevWeek = addDays(weekStart, -7);
    const nextWeek = addDays(weekStart, 7);
    const todayMon = startOfMonday(new Date());

    const therapistQS = sp.therapist ? `&therapist=${sp.therapist}` : "";

    return (
        <div className="grid gap-6">
            <header>
                <h1 className="headline text-base md:text-lg uppercase text-night-900">Calendario</h1>
                <p className="text-ink-500 text-sm">
                    Vista semanal de citas. Arrastra para reprogramar.
                </p>
            </header>

            <CalendarWeek
                weekStart={weekStart.toISOString()}
                weekStartDisplay={displayFmt.format(weekStart)}
                weekEndDisplay={displayFmt.format(addDays(weekStart, 6))}
                prevWeekHref={`/admin/calendario?week=${toISODate(prevWeek)}${therapistQS}`}
                nextWeekHref={`/admin/calendario?week=${toISODate(nextWeek)}${therapistQS}`}
                todayHref={`/admin/calendario?week=${toISODate(todayMon)}${therapistQS}`}
                appointments={calendarAppointments}
                therapists={therapists}
                selectedTherapistId={sp.therapist}
            />
        </div>
    );
}
