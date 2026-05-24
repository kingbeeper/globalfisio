import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/money";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeZone: "Europe/Madrid",
});

type SearchParams = Promise<{ filter?: string; q?: string }>;

const STATUS_LABEL: Record<string, { label: string; chip: string }> = {
    DRAFT:       { label: "Borrador",   chip: "bg-gray-100 text-ink-500" },
    ISSUED:      { label: "Emitida",    chip: "bg-mint-50 text-mint-600" },
    RECTIFIED:   { label: "Rectificada", chip: "bg-amber-50 text-amber-700" },
    CANCELLED:   { label: "Anulada",    chip: "bg-red-50 text-red-600" },
};

export default async function FacturasPage({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams;
    const filter = sp.filter ?? "all";
    const q = sp.q?.trim() ?? "";

    const where = {
        ...(filter === "draft"  && { status: "DRAFT" }),
        ...(filter === "issued" && { status: "ISSUED" }),
        ...(q && {
            OR: [
                { fullNumber: { contains: q } },
                { customerName: { contains: q } },
                { customerEmail: { contains: q } },
            ],
        }),
    };

    const [invoices, totalsAggIssued] = await Promise.all([
        prisma.invoice.findMany({
            where,
            orderBy: [{ issuedAt: "desc" }, { createdAt: "desc" }],
            include: { series: { select: { code: true } } },
            take: 100,
        }),
        prisma.invoice.aggregate({
            where: { status: "ISSUED" },
            _sum: { totalCents: true },
            _count: true,
        }),
    ]);

    const filters = [
        { value: "all", label: "Todas" },
        { value: "draft", label: "Borradores" },
        { value: "issued", label: "Emitidas" },
    ];

    return (
        <div className="grid gap-6">
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="headline text-base md:text-lg uppercase text-night-900">Facturas</h1>
                    <p className="text-ink-500 text-sm">
                        {totalsAggIssued._count} emitidas · {formatCents(totalsAggIssued._sum.totalCents ?? 0)} facturado
                    </p>
                </div>
                <Link href="/admin/facturas/nueva" className="btn btn-primary btn-sm">+ Nueva factura</Link>
            </header>

            <div className="flex flex-wrap items-center gap-2 text-sm">
                {filters.map(f => (
                    <a
                        key={f.value}
                        href={`/admin/facturas?filter=${f.value}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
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
                <form action="/admin/facturas" className="ml-auto flex items-center gap-2">
                    <input type="hidden" name="filter" value={filter} />
                    <input
                        name="q"
                        defaultValue={q}
                        placeholder="Buscar nº, paciente o email…"
                        className="px-3 py-1.5 text-sm rounded-full border border-gray-200 focus:outline-none focus:border-night-900"
                    />
                </form>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                {invoices.length === 0 ? (
                    <p className="text-ink-500 text-sm p-6">Sin facturas con este filtro.</p>
                ) : (
                    <table className="w-full text-sm">
                        <thead className="bg-cream text-ink-500">
                            <tr className="text-left">
                                <th className="px-4 py-3">Número</th>
                                <th className="px-4 py-3">Fecha</th>
                                <th className="px-4 py-3">Cliente</th>
                                <th className="px-4 py-3">Estado</th>
                                <th className="px-4 py-3 text-right">Total</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {invoices.map(inv => (
                                <tr key={inv.id} className="hover:bg-cream/50">
                                    <td className="px-4 py-3 font-mono text-ink-900">
                                        {inv.status === "DRAFT" ? <span className="text-ink-400">[borrador]</span> : inv.fullNumber}
                                    </td>
                                    <td className="px-4 py-3 text-ink-500">{dateFmt.format(inv.issueDate)}</td>
                                    <td className="px-4 py-3">
                                        <div className="text-ink-900">{inv.customerName}</div>
                                        {inv.customerEmail && <div className="text-xs text-ink-400">{inv.customerEmail}</div>}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_LABEL[inv.status]?.chip ?? ""}`}>
                                            {STATUS_LABEL[inv.status]?.label ?? inv.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right font-mono">{formatCents(inv.totalCents)}</td>
                                    <td className="px-4 py-3 text-right">
                                        <Link href={`/admin/facturas/${inv.id}`} className="text-night-900 hover:text-accent-600 text-sm font-medium">
                                            Abrir →
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
