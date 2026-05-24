import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import InvoiceForm from "@/components/admin/InvoiceForm";
import InvoiceActions from "@/components/admin/InvoiceActions";
import { formatCents, formatCentsPlain } from "@/lib/money";
import type { InvoiceKindValue } from "@/lib/validators";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "long",
    timeZone: "Europe/Madrid",
});

const STATUS_LABEL: Record<string, { label: string; chip: string }> = {
    DRAFT:     { label: "Borrador",   chip: "bg-gray-100 text-ink-500" },
    ISSUED:    { label: "Emitida",    chip: "bg-mint-50 text-mint-600" },
    RECTIFIED: { label: "Rectificada", chip: "bg-amber-50 text-amber-700" },
    CANCELLED: { label: "Anulada",    chip: "bg-red-50 text-red-600" },
};

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const [invoice, series, issuer] = await Promise.all([
        prisma.invoice.findUnique({
            where: { id },
            include: {
                lines: { orderBy: { createdAt: "asc" } },
                rectifies: { select: { id: true, fullNumber: true } },
                rectifiedBy: { select: { id: true, fullNumber: true, status: true } },
            },
        }),
        prisma.invoiceSeries.findMany({ orderBy: [{ isDefault: "desc" }, { code: "asc" }] }),
        prisma.issuerSettings.findUnique({ where: { id: 1 } }),
    ]);
    if (!invoice) notFound();

    const editable = invoice.status === "DRAFT";
    const status = STATUS_LABEL[invoice.status] ?? { label: invoice.status, chip: "" };

    const issuerReady = !!issuer && !!issuer.nif;

    return (
        <div className="grid gap-6 max-w-4xl">
            <header>
                <Link href="/admin/facturas" className="text-sm text-night-900 hover:underline">← Volver al listado</Link>
                <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="headline text-base md:text-lg uppercase text-night-900">
                            {invoice.status === "DRAFT" ? "Borrador de factura" : `Factura ${invoice.fullNumber}`}
                        </h1>
                        <p className="text-ink-500 text-sm">
                            {dateFmt.format(invoice.issueDate)} · {invoice.customerName} · {formatCents(invoice.totalCents)}
                        </p>
                        {invoice.rectifies && (
                            <p className="text-xs text-amber-700 mt-1">
                                Rectifica a{" "}
                                <Link href={`/admin/facturas/${invoice.rectifies.id}`} className="underline">{invoice.rectifies.fullNumber}</Link>
                            </p>
                        )}
                        {invoice.rectifiedBy.length > 0 && (
                            <p className="text-xs text-amber-700 mt-1">
                                Rectificada por{" "}
                                {invoice.rectifiedBy.map((r, i) => (
                                    <span key={r.id}>
                                        {i > 0 && ", "}
                                        <Link href={`/admin/facturas/${r.id}`} className="underline">{r.fullNumber}</Link>
                                    </span>
                                ))}
                            </p>
                        )}
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${status.chip}`}>{status.label}</span>
                </div>
            </header>

            <InvoiceActions
                invoiceId={invoice.id}
                status={invoice.status}
                hasEmail={!!invoice.customerEmail}
                issuerReady={issuerReady}
            />

            {invoice.hash && (
                <div className="bg-cream rounded-2xl border border-gray-100 p-4 text-xs grid gap-1">
                    <p className="font-semibold text-ink-900">Huella Verifactu</p>
                    <p className="font-mono break-all text-ink-500">{invoice.hash}</p>
                    {invoice.hashPrev && (
                        <>
                            <p className="font-semibold text-ink-900 mt-2">Huella anterior</p>
                            <p className="font-mono break-all text-ink-500">{invoice.hashPrev}</p>
                        </>
                    )}
                    <p className="text-ink-400 mt-1">
                        Cadena SHA-256 según aproximación a Orden HAC/1177/2024. Para envío real a AEAT necesitas tu certificado X.509.
                    </p>
                </div>
            )}

            <InvoiceForm
                seriesOptions={series.map(s => ({ id: s.id, code: s.code, isDefault: s.isDefault }))}
                initial={{
                    id: invoice.id,
                    seriesId: invoice.seriesId,
                    kind: invoice.kind as InvoiceKindValue,
                    customerName: invoice.customerName,
                    customerNif: invoice.customerNif ?? "",
                    customerEmail: invoice.customerEmail ?? "",
                    customerAddress: invoice.customerAddress ?? "",
                    vatExemptReason: invoice.vatExemptReason ?? "",
                    notes: invoice.notes ?? "",
                    appointmentId: invoice.appointmentId ?? "",
                    rectifiesId: invoice.rectifiesId ?? "",
                    lines: invoice.lines.map(l => ({
                        description: l.description,
                        quantity: l.quantity,
                        unitPriceEuros: formatCentsPlain(l.unitPriceCents),
                        vatRatePct: l.vatRatePct,
                    })),
                    editable,
                }}
            />
        </div>
    );
}
