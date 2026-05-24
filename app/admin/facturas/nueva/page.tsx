import Link from "next/link";
import { prisma } from "@/lib/prisma";
import InvoiceForm from "@/components/admin/InvoiceForm";

export default async function NuevaFacturaPage() {
    const series = await prisma.invoiceSeries.findMany({
        orderBy: [{ isDefault: "desc" }, { code: "asc" }],
    });
    const defaultSeries = series.find(s => s.isDefault) ?? series[0];

    return (
        <div className="grid gap-6 max-w-4xl">
            <header>
                <Link href="/admin/facturas" className="text-sm text-night-900 hover:underline">← Volver al listado</Link>
                <h1 className="mt-2 headline text-base md:text-lg uppercase text-night-900">Nueva factura</h1>
                <p className="text-ink-500 text-sm">Crea un borrador. Luego lo emites para congelar el número y la huella.</p>
            </header>

            {series.length === 0 ? (
                <div className="bg-amber-50 border border-amber-100 text-amber-800 rounded-2xl p-5 text-sm">
                    No hay series de facturación. Crea al menos una en{" "}
                    <Link href="/admin/configuracion" className="underline">Configuración</Link>{" "}
                    antes de emitir facturas.
                </div>
            ) : (
                <InvoiceForm
                    seriesOptions={series.map(s => ({ id: s.id, code: s.code, isDefault: s.isDefault }))}
                    initial={{
                        seriesId: defaultSeries.id,
                        kind: "SIMPLIFIED",
                        customerName: "",
                        customerNif: "",
                        customerEmail: "",
                        customerAddress: "",
                        vatExemptReason: "",
                        notes: "",
                        appointmentId: "",
                        rectifiesId: "",
                        lines: [],
                        editable: true,
                    }}
                />
            )}
        </div>
    );
}
