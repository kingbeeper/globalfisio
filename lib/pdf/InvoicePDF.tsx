import React from "react";
import {
    Document,
    Page,
    Text,
    View,
    StyleSheet,
    Image,
} from "@react-pdf/renderer";
import { formatCents } from "@/lib/money";

export type InvoiceLineRow = {
    description: string;
    quantity: number;
    unitPriceCents: number;
    vatRatePct: number;
    lineTotalCents: number;
    vatCents: number;
};

export type InvoiceForPdf = {
    fullNumber: string;
    issueDate: Date;
    issuedAt: Date | null;
    kind: string;
    status: string;
    customerName: string;
    customerNif: string | null;
    customerEmail: string | null;
    customerAddress: string | null;
    vatExemptReason: string | null;
    notes: string | null;
    subtotalCents: number;
    vatCents: number;
    totalCents: number;
    hash: string | null;
    hashPrev: string | null;
    lines: InvoiceLineRow[];
    rectifies?: { fullNumber: string } | null;
};

export type IssuerForPdf = {
    name: string;
    nif: string;
    address: string;
    postalCode: string;
    city: string;
    province: string;
    email: string | null;
    phone: string | null;
};

const styles = StyleSheet.create({
    page: { padding: 40, fontSize: 10, fontFamily: "Helvetica", color: "#1f2d3d" },
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 },
    h1: { fontSize: 22, fontWeight: 700, marginBottom: 2 },
    h2: { fontSize: 12, fontWeight: 700, marginBottom: 4, color: "#2c6b96" },
    muted: { color: "#5a6b7d" },
    small: { fontSize: 8, color: "#8b97a5" },
    issuerBlock: { width: 220 },
    customerBlock: { width: 220 },
    block: { marginBottom: 18 },
    row: { flexDirection: "row", marginBottom: 2 },
    label: { width: 70, color: "#5a6b7d" },
    table: { marginTop: 6, borderTopWidth: 0.5, borderTopColor: "#cdd6df" },
    tr: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: "#e2e8f0", paddingVertical: 6 },
    thRow: { flexDirection: "row", backgroundColor: "#f4f8fb", paddingVertical: 6, paddingHorizontal: 4, fontWeight: 700 },
    cellDesc: { flex: 4, paddingHorizontal: 4 },
    cellQty: { flex: 1, paddingHorizontal: 4, textAlign: "right" },
    cellPrice: { flex: 1.4, paddingHorizontal: 4, textAlign: "right" },
    cellVat: { flex: 1, paddingHorizontal: 4, textAlign: "right" },
    cellTotal: { flex: 1.4, paddingHorizontal: 4, textAlign: "right" },
    totalsBox: { marginTop: 12, alignSelf: "flex-end", width: 240 },
    totalsRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
    totalsGrand: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#1f2d3d", marginTop: 4, paddingTop: 6, fontWeight: 700, fontSize: 12 },
    footer: { position: "absolute", bottom: 30, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
    qr: { width: 100, height: 100 },
    chainBlock: { marginTop: 12, padding: 8, backgroundColor: "#f4f8fb", borderRadius: 4 },
    draftStamp: { position: "absolute", top: 40, right: 40, transform: "rotate(-12deg)", border: "2px solid #c14b4b", padding: 6, color: "#c14b4b", fontWeight: 700, fontSize: 14 },
});

const dateFmt = new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: "Europe/Madrid" });

export function InvoicePDF({
    invoice,
    issuer,
    qrDataUrl,
}: {
    invoice: InvoiceForPdf;
    issuer: IssuerForPdf;
    qrDataUrl: string | null;
}) {
    const isDraft = invoice.status === "DRAFT";
    const title =
        invoice.kind === "RECTIFICATIVA" ? "Factura rectificativa" :
        invoice.kind === "SIMPLIFIED"    ? "Factura simplificada" :
                                           "Factura";

    return (
        <Document title={`Factura ${invoice.fullNumber}`}>
            <Page size="A4" style={styles.page}>
                {isDraft ? <Text style={styles.draftStamp}>BORRADOR</Text> : null}

                <View style={styles.header}>
                    <View>
                        <Text style={styles.h1}>{title}</Text>
                        <Text style={styles.muted}>{invoice.fullNumber}</Text>
                        <Text style={styles.muted}>
                            Fecha de expedición: {dateFmt.format(invoice.issueDate)}
                        </Text>
                        {invoice.rectifies ? (
                            <Text style={styles.muted}>Rectifica a: {invoice.rectifies.fullNumber}</Text>
                        ) : null}
                    </View>
                    <View style={styles.issuerBlock}>
                        <Text style={styles.h2}>Emisor</Text>
                        <Text>{issuer.name}</Text>
                        <Text style={styles.muted}>NIF: {issuer.nif}</Text>
                        <Text style={styles.muted}>{issuer.address}</Text>
                        <Text style={styles.muted}>{issuer.postalCode} {issuer.city} ({issuer.province})</Text>
                        {issuer.email ? <Text style={styles.muted}>{issuer.email}</Text> : null}
                        {issuer.phone ? <Text style={styles.muted}>{issuer.phone}</Text> : null}
                    </View>
                </View>

                <View style={styles.block}>
                    <Text style={styles.h2}>Cliente</Text>
                    <Text>{invoice.customerName}</Text>
                    {invoice.customerNif ? <Text style={styles.muted}>NIF: {invoice.customerNif}</Text> : null}
                    {invoice.customerAddress ? <Text style={styles.muted}>{invoice.customerAddress}</Text> : null}
                    {invoice.customerEmail ? <Text style={styles.muted}>{invoice.customerEmail}</Text> : null}
                </View>

                <View style={styles.table}>
                    <View style={styles.thRow}>
                        <Text style={styles.cellDesc}>Concepto</Text>
                        <Text style={styles.cellQty}>Cant.</Text>
                        <Text style={styles.cellPrice}>Precio</Text>
                        <Text style={styles.cellVat}>IVA</Text>
                        <Text style={styles.cellTotal}>Importe</Text>
                    </View>
                    {invoice.lines.map((l, i) => (
                        <View key={i} style={styles.tr}>
                            <Text style={styles.cellDesc}>{l.description}</Text>
                            <Text style={styles.cellQty}>{l.quantity}</Text>
                            <Text style={styles.cellPrice}>{formatCents(l.unitPriceCents)}</Text>
                            <Text style={styles.cellVat}>{l.vatRatePct}%</Text>
                            <Text style={styles.cellTotal}>{formatCents(l.lineTotalCents)}</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.totalsBox}>
                    <View style={styles.totalsRow}>
                        <Text style={styles.muted}>Base imponible</Text>
                        <Text>{formatCents(invoice.subtotalCents)}</Text>
                    </View>
                    <View style={styles.totalsRow}>
                        <Text style={styles.muted}>IVA</Text>
                        <Text>{formatCents(invoice.vatCents)}</Text>
                    </View>
                    <View style={styles.totalsGrand}>
                        <Text>Total</Text>
                        <Text>{formatCents(invoice.totalCents)}</Text>
                    </View>
                </View>

                {invoice.vatExemptReason ? (
                    <View style={styles.block}>
                        <Text style={styles.muted}>
                            Operación exenta de IVA — {invoice.vatExemptReason}
                        </Text>
                    </View>
                ) : null}

                {invoice.notes ? (
                    <View style={styles.block}>
                        <Text style={styles.h2}>Notas</Text>
                        <Text style={styles.muted}>{invoice.notes}</Text>
                    </View>
                ) : null}

                {invoice.hash ? (
                    <View style={styles.chainBlock}>
                        <Text style={styles.small}>Sistema de facturación verificable (Verifactu)</Text>
                        <Text style={styles.small}>Huella: {invoice.hash}</Text>
                        {invoice.hashPrev ? <Text style={styles.small}>Huella anterior: {invoice.hashPrev}</Text> : null}
                    </View>
                ) : null}

                <View style={styles.footer}>
                    <View>
                        <Text style={styles.small}>
                            Factura emitida por sistema informático conforme al Real Decreto 1007/2023 y la Orden HAC/1177/2024.
                        </Text>
                        <Text style={styles.small}>VERI*FACTU</Text>
                    </View>
                    {qrDataUrl ? <Image src={qrDataUrl} style={styles.qr} /> : null}
                </View>
            </Page>
        </Document>
    );
}
