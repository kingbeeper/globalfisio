import { prisma } from "@/lib/prisma";
import { renderInvoicePdfBuffer } from "@/lib/pdf/render";

async function main() {
    let series = await prisma.invoiceSeries.findFirst();
    if (!series) {
        series = await prisma.invoiceSeries.create({
            data: { code: "TEST", description: "Smoke test", isDefault: false },
        });
    }
    // Clean any orphan rows from prior smoke runs
    await prisma.invoiceLine.deleteMany({ where: { invoice: { fullNumber: { startsWith: "SMOKE-" } } } });
    await prisma.invoice.deleteMany({ where: { fullNumber: { startsWith: "SMOKE-" } } });

    const draft = await prisma.invoice.create({
        data: {
            seriesId: series.id,
            number: null,
            fullNumber: `SMOKE-${Date.now()}`,
            kind: "SIMPLIFIED",
            status: "DRAFT",
            customerName: "Smoke Test",
            customerEmail: "smoke@example.com",
            vatExemptReason: "Art. 20.Uno.3 LIVA",
            subtotalCents: 4500,
            vatCents: 0,
            totalCents: 4500,
            lines: {
                create: [{
                    description: "Sesión de prueba",
                    quantity: 1,
                    unitPriceCents: 4500,
                    vatRatePct: 0,
                    lineTotalCents: 4500,
                    vatCents: 0,
                }],
            },
        },
    });

    console.log("Created draft", draft.id);

    const buf = await renderInvoicePdfBuffer(draft.id);
    console.log("PDF bytes:", buf.byteLength);
    if (buf.byteLength < 1000) throw new Error("PDF suspiciously small");
    if (buf.slice(0, 5).toString("utf8") !== "%PDF-") throw new Error("Not a PDF header");

    await prisma.invoiceLine.deleteMany({ where: { invoiceId: draft.id } });
    await prisma.invoice.delete({ where: { id: draft.id } });
    console.log("OK — PDF renderer works and bytes are a valid PDF header.");
}

main()
    .catch(e => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
