import { prisma } from "@/lib/prisma";
import IssuerSettingsForm from "@/components/admin/IssuerSettingsForm";
import InvoiceSeriesSection from "@/components/admin/InvoiceSeriesSection";

export const metadata = { title: "Configuración · Panel · GlobalFisio" };

export default async function ConfiguracionPage() {
    const [issuer, series] = await Promise.all([
        prisma.issuerSettings.findUnique({ where: { id: 1 } }),
        prisma.invoiceSeries.findMany({ orderBy: [{ isDefault: "desc" }, { code: "asc" }] }),
    ]);

    return (
        <div className="grid gap-8 max-w-3xl">
            <header>
                <h1 className="headline text-base md:text-lg uppercase text-night-900">Configuración fiscal</h1>
                <p className="text-ink-500 text-sm">
                    Datos del emisor y series de facturación. Necesarios antes de emitir la primera factura.
                </p>
            </header>

            <section className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="headline text-base md:text-lg uppercase text-night-900 mb-4">Datos del emisor</h2>
                <IssuerSettingsForm
                    initial={{
                        name: issuer?.name ?? "",
                        nif: issuer?.nif ?? "",
                        address: issuer?.address ?? "",
                        postalCode: issuer?.postalCode ?? "",
                        city: issuer?.city ?? "",
                        province: issuer?.province ?? "",
                        country: issuer?.country ?? "ES",
                        email: issuer?.email ?? "",
                        phone: issuer?.phone ?? "",
                        verifactuProduction: issuer?.verifactuProduction ?? false,
                    }}
                />
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="headline text-base md:text-lg uppercase text-night-900 mb-1">Series de facturación</h2>
                <p className="text-ink-500 text-sm mb-4">
                    Cada serie lleva su propio contador correlativo, sin huecos (requisito legal). Marca una como predeterminada para que aparezca por defecto al crear facturas.
                </p>
                <InvoiceSeriesSection
                    series={series.map(s => ({
                        id: s.id,
                        code: s.code,
                        description: s.description,
                        nextNumber: s.nextNumber,
                        isDefault: s.isDefault,
                    }))}
                />
            </section>
        </div>
    );
}
