import { createHash } from "crypto";
import { formatCentsForAeat } from "@/lib/money";

// ============================================================
// Hash chain (SHA-256 hex uppercase)
//
// Approximation of the AEAT Verifactu "Registro de Alta" huella per
// Orden HAC/1177/2024 art. 13. The exact field-set and ordering may evolve;
// validate with your gestoría / current AEAT spec before going to production.
// What matters for local integrity is: same input → same output, and any
// change to a frozen invoice will break the chain on the next one.
// ============================================================

export type InvoiceHashInput = {
    issuerNif: string;
    fullNumber: string;          // e.g. "F2026/0001"
    issueDate: Date;
    kind: string;                // ORDINARY | SIMPLIFIED | RECTIFICATIVA
    vatCents: number;
    totalCents: number;
    hashPrev: string;            // previous invoice's hash, or "" if first
    generatedAt: Date;
};

function fmtDateAeat(d: Date): string {
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
}

function fmtDateTimeIso(d: Date): string {
    return d.toISOString();
}

export function buildHashSource(input: InvoiceHashInput): string {
    return [
        input.issuerNif,
        input.fullNumber,
        fmtDateAeat(input.issueDate),
        input.kind,
        formatCentsForAeat(input.vatCents),
        formatCentsForAeat(input.totalCents),
        input.hashPrev,
        fmtDateTimeIso(input.generatedAt),
    ].join("&");
}

export function computeInvoiceHash(input: InvoiceHashInput): string {
    const src = buildHashSource(input);
    return createHash("sha256").update(src, "utf8").digest("hex").toUpperCase();
}

// ============================================================
// Line computation (cents-only arithmetic, no floats)
// ============================================================

export type LineComputation = {
    lineTotalCents: number;
    vatCents: number;
};

export function computeLine(quantity: number, unitPriceCents: number, vatRatePct: number): LineComputation {
    const lineTotalCents = quantity * unitPriceCents;
    // Round half-up at the line level to keep totals exact.
    const vatCents = Math.round((lineTotalCents * vatRatePct) / 100);
    return { lineTotalCents, vatCents };
}

export type InvoiceTotals = {
    subtotalCents: number;
    vatCents: number;
    totalCents: number;
};

export function sumTotals(lines: LineComputation[]): InvoiceTotals {
    let subtotalCents = 0;
    let vatCents = 0;
    for (const l of lines) {
        subtotalCents += l.lineTotalCents;
        vatCents += l.vatCents;
    }
    return {
        subtotalCents,
        vatCents,
        totalCents: subtotalCents + vatCents,
    };
}

// ============================================================
// Series numbering — formats the full number string.
// ============================================================

export function formatFullNumber(seriesCode: string, number: number): string {
    return `${seriesCode}/${String(number).padStart(4, "0")}`;
}
