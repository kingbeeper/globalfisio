import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function TeamPage() {
    const therapists = await prisma.therapist.findMany({
        orderBy: [{ isActive: "desc" }, { name: "asc" }],
        include: {
            _count: { select: { appointments: true } },
        },
    });

    return (
        <div className="grid gap-6">
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="headline text-base md:text-lg uppercase text-night-900">Equipo</h1>
                    <p className="text-ink-500 text-sm">
                        {therapists.length} fisioterapeuta{therapists.length !== 1 ? "s" : ""} registrado
                        {therapists.length !== 1 ? "s" : ""}
                    </p>
                </div>
                <Link href="/admin/equipo/nuevo" className="btn btn-primary btn-sm">+ Nuevo fisio</Link>
            </header>

            {therapists.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-ink-400">
                    Aún no hay fisioterapeutas. Añade al primero para empezar a asignar citas.
                </div>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {therapists.map(t => (
                        <li key={t.id}>
                            <Link
                                href={`/admin/equipo/${t.id}`}
                                className="block h-full bg-white border border-gray-100 rounded-2xl p-5 transition hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(31,45,61,0.08)]"
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <span
                                        className="inline-flex items-center justify-center w-12 h-12 rounded-full text-white headline text-base md:text-lg uppercase text-night-900"
                                        style={{ background: t.color }}
                                    >
                                        {t.name.split(" ").map(p => p[0]).slice(0, 2).join("")}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-ink-900 truncate">{t.name}</p>
                                        {t.specialty && (
                                            <p className="text-xs text-ink-400 truncate">{t.specialty}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between text-xs text-ink-500">
                                    <span>{t._count.appointments} citas asignadas</span>
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-semibold ${
                                            t.isActive
                                                ? "text-mint-600 bg-mint-50"
                                                : "text-ink-400 bg-cream"
                                        }`}
                                    >
                                        <span
                                            className={`w-1.5 h-1.5 rounded-full ${
                                                t.isActive ? "bg-mint-500" : "bg-ink-400"
                                            }`}
                                        />
                                        {t.isActive ? "Activo" : "Inactivo"}
                                    </span>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
