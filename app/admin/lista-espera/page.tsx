import { prisma } from "@/lib/prisma";
import WaitlistRowActions from "@/components/admin/WaitlistRowActions";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeZone: "Europe/Madrid",
});

const dateTimeFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
});

type SearchParams = Promise<{ filter?: string }>;

export default async function WaitlistPage({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams;
    const filter = sp.filter ?? "pending";

    const where =
        filter === "notified"  ? { notifiedAt: { not: null }, convertedToId: null } :
        filter === "proposed"  ? { proposalStatus: "PENDING" } :
        filter === "converted" ? { convertedToId: { not: null } } :
        filter === "all"       ? {} :
                                 { notifiedAt: null, convertedToId: null };

    const entries = await prisma.waitlistEntry.findMany({
        where,
        orderBy: [{ proposalStatus: "asc" }, { notifiedAt: "asc" }, { createdAt: "asc" }],
    });

    const filters = [
        { value: "pending", label: "Pendientes" },
        { value: "proposed", label: "Propuestas en curso" },
        { value: "notified", label: "Avisadas" },
        { value: "converted", label: "Convertidas" },
        { value: "all", label: "Todas" },
    ];

    function toInputValue(d: Date | null): string | null {
        if (!d) return null;
        const pad = (n: number) => String(n).padStart(2, "0");
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    return (
        <div className="grid gap-6">
            <header>
                <h1 className="headline text-base md:text-lg uppercase text-night-900">Lista de espera</h1>
                <p className="text-ink-500 text-sm">
                    Cuando se cancela una cita confirmada, se notifica al primer paciente en espera
                    cuyo servicio y rango de fechas encajen.
                </p>
            </header>

            <div className="flex flex-wrap gap-2 text-sm">
                {filters.map(f => (
                    <a
                        key={f.value}
                        href={`/admin/lista-espera?filter=${f.value}`}
                        className={[
                            "px-3 py-1.5 rounded-full font-medium transition",
                            filter === f.value
                                ? "bg-night-900 text-white"
                                : "bg-white border border-gray-200 text-ink-500 hover:border-night-900",
                        ].join(" ")}
                    >
                        {f.label}
                    </a>
                ))}
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                {entries.length === 0 ? (
                    <p className="text-ink-500 text-sm p-6">No hay entradas con este filtro.</p>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {entries.map(e => (
                            <li key={e.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-semibold text-ink-900">{e.name}</span>
                                        <span className="text-xs px-2 py-0.5 rounded-full bg-cream text-night-900">
                                            {e.service}
                                        </span>
                                        {e.proposalStatus === "PENDING" && e.proposedDate && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-accent-400/30 text-night-900 font-semibold">
                                                Propuesta enviada · {dateTimeFmt.format(e.proposedDate)}
                                            </span>
                                        )}
                                        {e.proposalStatus === "ACCEPTED" && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-night-900 text-accent-500 font-bold uppercase tracking-wider">
                                                Aceptada
                                            </span>
                                        )}
                                        {e.proposalStatus === "REJECTED" && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-700 font-semibold">
                                                Rechazó la fecha
                                            </span>
                                        )}
                                        {e.notifiedAt && !e.proposalStatus && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-mint-50 text-mint-600">
                                                Avisada · {dateTimeFmt.format(e.notifiedAt)}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-ink-500 mt-1">
                                        <a href={`mailto:${e.email}`} className="hover:text-accent-600">{e.email}</a>
                                        {" · "}
                                        <a href={`tel:${e.phone}`} className="hover:text-accent-600">{e.phone}</a>
                                    </p>
                                    <p className="text-xs text-ink-400 mt-1">
                                        Apuntada el {dateTimeFmt.format(e.createdAt)}
                                        {(e.earliestDate || e.latestDate) && (
                                            <>
                                                {" · Ventana: "}
                                                {e.earliestDate ? dateFmt.format(e.earliestDate) : "ya"}
                                                {" – "}
                                                {e.latestDate ? dateFmt.format(e.latestDate) : "sin límite"}
                                            </>
                                        )}
                                    </p>
                                    {e.notes && (
                                        <p className="text-sm text-ink-500 mt-2 italic bg-cream p-2 rounded-lg max-w-xl">“{e.notes}”</p>
                                    )}
                                </div>
                                <WaitlistRowActions
                                    id={e.id}
                                    notified={!!e.notifiedAt}
                                    proposalStatus={e.proposalStatus}
                                    converted={!!e.convertedToId}
                                    defaultDate={toInputValue(e.proposedDate ?? e.earliestDate ?? null)}
                                />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
