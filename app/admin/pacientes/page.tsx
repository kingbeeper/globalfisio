import Link from "next/link";
import { listPatients } from "@/lib/patients";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeZone: "Europe/Madrid",
});

type SearchParams = Promise<{ q?: string }>;

export default async function PatientsPage({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams;
    const patients = await listPatients(sp.q);

    return (
        <div className="grid gap-6">
            <header className="grid gap-3 sm:flex sm:flex-wrap sm:items-end sm:justify-between">
                <div>
                    <h1 className="headline text-base md:text-lg uppercase text-night-900">Pacientes</h1>
                    <p className="text-ink-500 text-sm">
                        {patients.length} paciente{patients.length !== 1 ? "s" : ""}
                    </p>
                </div>
                <form className="flex gap-2 w-full sm:w-auto">
                    <input
                        type="search"
                        name="q"
                        defaultValue={sp.q ?? ""}
                        placeholder="Buscar por nombre, email o teléfono…"
                        className="text-sm px-4 py-2.5 border-[1.5px] border-gray-200 rounded-xl bg-white focus:outline-none focus:border-night-900 flex-1 sm:min-w-[280px]"
                    />
                    <button type="submit" className="btn btn-ghost btn-sm">Buscar</button>
                </form>
            </header>

            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                {patients.length === 0 ? (
                    <div className="p-10 text-center text-ink-400">No hay pacientes.</div>
                ) : (
                    <>
                        {/* Mobile + tablet: card list */}
                        <ul className="lg:hidden divide-y divide-gray-100">
                            {patients.map(p => (
                                <li key={p.email} className="p-4">
                                    <Link
                                        href={`/admin/pacientes/${encodeURIComponent(p.email)}`}
                                        className="font-semibold text-ink-900 hover:text-accent-600 break-words"
                                    >
                                        {p.name}
                                    </Link>
                                    <p className="text-xs text-ink-400 break-all">{p.email}</p>
                                    <p className="text-xs text-ink-400">{p.phone}</p>
                                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                                        <div className="bg-cream rounded-lg p-2">
                                            <p className="text-ink-400">Citas</p>
                                            <p className="font-semibold text-ink-900">{p.totalAppointments}</p>
                                        </div>
                                        <div className="bg-cream rounded-lg p-2">
                                            <p className="text-ink-400">Última</p>
                                            <p className="font-semibold text-ink-900 truncate">
                                                {p.lastVisit ? dateFmt.format(p.lastVisit) : "—"}
                                            </p>
                                        </div>
                                        <div className={`rounded-lg p-2 ${p.nextAppointment ? "bg-mint-50" : "bg-cream"}`}>
                                            <p className="text-ink-400">Próxima</p>
                                            <p className={`font-semibold truncate ${p.nextAppointment ? "text-mint-600" : "text-ink-900"}`}>
                                                {p.nextAppointment ? dateFmt.format(p.nextAppointment) : "—"}
                                            </p>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        {/* Desktop: table */}
                        <div className="hidden lg:block overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-cream text-left text-xs uppercase tracking-wider text-ink-400">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">Paciente</th>
                                        <th className="px-4 py-3 font-semibold">Citas</th>
                                        <th className="px-4 py-3 font-semibold">Última visita</th>
                                        <th className="px-4 py-3 font-semibold">Próxima cita</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {patients.map(p => (
                                        <tr key={p.email} className="border-t border-gray-100">
                                            <td className="px-4 py-3">
                                                <Link
                                                    href={`/admin/pacientes/${encodeURIComponent(p.email)}`}
                                                    className="font-semibold text-ink-900 hover:text-accent-600"
                                                >
                                                    {p.name}
                                                </Link>
                                                <div className="text-xs text-ink-400">{p.email} · {p.phone}</div>
                                            </td>
                                            <td className="px-4 py-3 text-ink-500">
                                                <span className="font-semibold text-ink-900">{p.totalAppointments}</span>
                                                <span className="text-xs text-ink-400 ml-1">({p.completedCount} completadas)</span>
                                            </td>
                                            <td className="px-4 py-3 text-ink-500 whitespace-nowrap">
                                                {p.lastVisit ? dateFmt.format(p.lastVisit) : <span className="text-ink-400">—</span>}
                                            </td>
                                            <td className="px-4 py-3 text-ink-500 whitespace-nowrap">
                                                {p.nextAppointment ? (
                                                    <span className="text-mint-600 font-semibold">{dateFmt.format(p.nextAppointment)}</span>
                                                ) : (
                                                    <span className="text-ink-400">—</span>
                                                )}
                                            </td>
                                        </tr>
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
