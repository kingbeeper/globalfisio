import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { prisma } from "@/lib/prisma";
import { InvoicePDF, type InvoiceForPdf, type IssuerForPdf } from "@/lib/pdf/InvoicePDF";
import { buildVerifactuQrUrl, qrDataUrl } from "@/lib/invoice-qr";

const PLACEHOLDER_ISSUER: IssuerForPdf = {
    name: "Pendiente de configurar",
    nif: "B00000000",
    address: "Pendiente de configurar",
    postalCode: "28001",
    city: "Madrid",
    province: "Madrid",
    email: null,
    phone: null,
};

export async function renderInvoicePdfBuffer(invoiceId: string): Promise<Buffer> {
    const invoice = await prisma.invoice.findUnique({
        where: { id: invoiceId },
        include: {
            lines: { orderBy: { createdAt: "asc" } },
            rectifies: { select: { fullNumber: true } },
        },
    });
    if (!invoice) throw new Error("Factura no encontrada.");

    const issuerRow = await prisma.issuerSettings.findUnique({ where: { id: 1 } });
    const issuer: IssuerForPdf = issuerRow
        ? {
              name: issuerRow.name,
              nif: issuerRow.nif || "—",
              address: issuerRow.address,
              postalCode: issuerRow.postalCode,
              city: issuerRow.city,
              province: issuerRow.province,
              email: issuerRow.email,
              phone: issuerRow.phone,
          }
        : PLACEHOLDER_ISSUER;

    const data: InvoiceForPdf = {
        fullNumber: invoice.fullNumber,
        issueDate: invoice.issueDate,
        issuedAt: invoice.issuedAt,
        kind: invoice.kind,
        status: invoice.status,
        customerName: invoice.customerName,
        customerNif: invoice.customerNif,
        customerEmail: invoice.customerEmail,
        customerAddress: invoice.customerAddress,
        vatExemptReason: invoice.vatExemptReason,
        notes: invoice.notes,
        subtotalCents: invoice.subtotalCents,
        vatCents: invoice.vatCents,
        totalCents: invoice.totalCents,
        hash: invoice.hash,
        hashPrev: invoice.hashPrev,
        rectifies: invoice.rectifies,
        lines: invoice.lines.map(l => ({
            description: l.description,
            quantity: l.quantity,
            unitPriceCents: l.unitPriceCents,
            vatRatePct: l.vatRatePct,
            lineTotalCents: l.lineTotalCents,
            vatCents: l.vatCents,
        })),
    };

    // Verifactu QR — only meaningful once the invoice is issued (has fullNumber + total).
    let qr: string | null = null;
    if (invoice.status !== "DRAFT" && issuerRow?.nif) {
        const url = buildVerifactuQrUrl({
            issuerNif: issuerRow.nif,
            fullNumber: invoice.fullNumber,
            issueDate: invoice.issueDate,
            totalCents: invoice.totalCents,
            production: issuerRow.verifactuProduction,
        });
        qr = await qrDataUrl(url);
    }

    return renderToBuffer(<InvoicePDF invoice={data} issuer={issuer} qrDataUrl={qr} />);
}
