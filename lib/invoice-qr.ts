import QRCode from "qrcode";
import { formatCentsForAeat } from "@/lib/money";

// AEAT Verifactu QR URLs (Orden HAC/1177/2024, Anexo VI).
// Pre-production for testing, production for live.
const AEAT_QR_URL_PROD = "https://www2.agenciatributaria.gob.es/wlpl/TIKE-CONT/ValidarQR";
const AEAT_QR_URL_PRE  = "https://prewww2.aeat.es/wlpl/TIKE-CONT/ValidarQR";

export type QrInput = {
    issuerNif: string;
    fullNumber: string;
    issueDate: Date;
    totalCents: number;
    production: boolean;
};

function fmtDateAeat(d: Date): string {
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
}

export function buildVerifactuQrUrl(input: QrInput): string {
    const base = input.production ? AEAT_QR_URL_PROD : AEAT_QR_URL_PRE;
    const params = new URLSearchParams({
        nif: input.issuerNif,
        numserie: input.fullNumber,
        fecha: fmtDateAeat(input.issueDate),
        importe: formatCentsForAeat(input.totalCents),
    });
    return `${base}?${params.toString()}`;
}

// Returns a data URL (data:image/png;base64,...) so it can be embedded
// directly into HTML or react-pdf Image components.
export async function qrDataUrl(text: string): Promise<string> {
    return QRCode.toDataURL(text, {
        margin: 1,
        width: 256,
        errorCorrectionLevel: "M",
    });
}
