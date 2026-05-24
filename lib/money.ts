// Money is stored as integer cents to avoid float drift.
// Display layer converts to/from "45,00 €" strings.

const eurFmt = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export function formatCents(cents: number): string {
    return eurFmt.format(cents / 100);
}

// Same number but without the currency symbol — useful inside table cells.
export function formatCentsPlain(cents: number): string {
    return (cents / 100).toLocaleString("es-ES", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

// "30", "30,5", "30.50", "30,00 €" → 3000, 3050, 3050, 3000.
// Returns null when the input doesn't look like a number.
export function parseEurosToCents(input: string | null | undefined): number | null {
    if (input == null) return null;
    const cleaned = String(input)
        .replace(/€/g, "")
        .replace(/\s/g, "")
        .replace(/\./g, "")  // ES thousand separator
        .replace(/,/g, ".")  // ES decimal separator
        .trim();
    if (!cleaned) return null;
    const n = Number(cleaned);
    if (!Number.isFinite(n)) return null;
    return Math.round(n * 100);
}

// For AEAT Verifactu QR + hash chain: amounts go with dot decimal separator,
// 2 decimals, no thousands, no currency symbol. "30.00", "1245.50".
export function formatCentsForAeat(cents: number): string {
    const sign = cents < 0 ? "-" : "";
    const abs = Math.abs(cents);
    const euros = Math.floor(abs / 100);
    const remainder = String(abs % 100).padStart(2, "0");
    return `${sign}${euros}.${remainder}`;
}
