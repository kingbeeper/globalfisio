import Link from "next/link";
import StatusBadge from "@/components/admin/StatusBadge";
import type { AppointmentStatusValue } from "@/lib/validators";

const hourFmt = new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Madrid",
});

export type AgendaItem = {
    id: string;
    name: string;
    service: string;
    preferredDate: Date;
    status: AppointmentStatusValue;
    therapist: { name: string; color: string } | null;
};

function relativeBadge(preferredDate: Date, now: Date): string | null {
    const diffMin = Math.round((preferredDate.getTime() - now.getTime()) / 60000);
    if (diffMin < -10) return null;          // already past, don't badge
    if (diffMin < 0) return "Ahora";
    if (diffMin === 0) return "Ahora";
    if (diffMin < 60) return `En ${diffMin} min`;
    return null;
}

export default function TodayAgenda({ items, now }: { items: AgendaItem[]; now: Date }) {
    if (items.length === 0) {
        return (
            <div className="border border-ink-900/10 bg-white p-10 text-center">
                <p className="headline text-lg uppercase text-night-900">Día tranquilo.</p>
                <p className="text-ink-500 text-sm mt-2">No hay citas programadas para hoy.</p>
            </div>
        );
    }

    return (
        <ol className="border border-ink-900/10 bg-white divide-y divide-ink-900/10">
            {items.map(a => {
                const badge = relativeBadge(a.preferredDate, now);
                const isPast = a.preferredDate.getTime() < now.getTime() - 10 * 60000;
                return (
                    <li key={a.id} className={`grid grid-cols-[80px_1fr_auto] items-center gap-4 p-4 ${isPast ? "opacity-60" : ""}`}>
                        <div className="text-night-900">
                            <div className="stat-num text-lg">{hourFmt.format(a.preferredDate)}</div>
                            {badge && (
                                <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-accent-600">
                                    {badge}
                                </span>
                            )}
                        </div>
                        <div className="min-w-0">
                            <Link
                                href={`/admin/citas/${a.id}`}
                                className="font-semibold text-ink-900 hover:text-accent-600 transition"
                            >
                                {a.name}
                            </Link>
                            <div className="text-xs text-ink-500 mt-0.5 flex items-center gap-2 flex-wrap">
                                <span>{a.service}</span>
                                {a.therapist && (
                                    <>
                                        <span className="text-ink-300">·</span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <span
                                                aria-hidden="true"
                                                className="inline-block w-2 h-2 rounded-full"
                                                style={{ background: a.therapist.color }}
                                            />
                                            {a.therapist.name}
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                        <StatusBadge status={a.status} size="sm" />
                    </li>
                );
            })}
        </ol>
    );
}
