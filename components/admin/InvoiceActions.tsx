"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
    emailInvoiceToCustomer,
    issueInvoice,
    startRectification,
} from "@/lib/actions";

export default function InvoiceActions({
    invoiceId,
    status,
    hasEmail,
    issuerReady,
}: {
    invoiceId: string;
    status: string;
    hasEmail: boolean;
    issuerReady: boolean;
}) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const [pending, start] = useTransition();

    function handleIssue() {
        if (!issuerReady) {
            setError("Configura los datos fiscales del emisor en /admin/configuracion antes de emitir.");
            return;
        }
        if (!confirm("Emitir la factura ahora congela el número y la huella. ¿Continuar?")) return;
        setError(null);
        setInfo(null);
        start(async () => {
            const res = await issueInvoice(invoiceId);
            if (res?.ok) {
                setInfo("Factura emitida.");
                router.refresh();
            } else {
                setError(res?.error ?? "No se pudo emitir.");
            }
        });
    }

    function handleEmail() {
        setError(null);
        setInfo(null);
        start(async () => {
            const res = await emailInvoiceToCustomer(invoiceId);
            if (res?.ok) {
                setInfo("Email enviado (o registrado en consola si no hay RESEND_API_KEY).");
            } else {
                setError(res?.error ?? "No se pudo enviar.");
            }
        });
    }

    function handleRectify() {
        if (!confirm("Esto crea una factura rectificativa con las líneas en negativo. Edítala antes de emitir. ¿Continuar?")) return;
        setError(null);
        setInfo(null);
        start(async () => {
            await startRectification(invoiceId);
        });
    }

    const showIssue = status === "DRAFT";
    const showIssued = status === "ISSUED" || status === "RECTIFIED";

    return (
        <div className="flex flex-wrap items-center gap-3">
            {showIssue && (
                <button onClick={handleIssue} disabled={pending} className="btn btn-primary disabled:opacity-60">
                    {pending ? "Procesando…" : "Emitir factura"}
                </button>
            )}
            {showIssued && (
                <>
                    <a
                        href={`/api/facturas/${invoiceId}/pdf`}
                        target="_blank"
                        rel="noopener"
                        className="btn btn-primary"
                    >
                        Ver PDF
                    </a>
                    <button
                        onClick={handleEmail}
                        disabled={pending || !hasEmail}
                        title={!hasEmail ? "La factura no tiene email de cliente" : ""}
                        className="btn btn-ghost disabled:opacity-50"
                    >
                        {pending ? "Enviando…" : "Enviar al cliente"}
                    </button>
                    {status === "ISSUED" && (
                        <button onClick={handleRectify} disabled={pending} className="btn btn-ghost text-amber-700 border-amber-100 hover:bg-amber-50">
                            Rectificar
                        </button>
                    )}
                </>
            )}
            {status === "DRAFT" && (
                <a
                    href={`/api/facturas/${invoiceId}/pdf`}
                    target="_blank"
                    rel="noopener"
                    className="btn btn-ghost"
                >
                    Vista previa PDF
                </a>
            )}
            {info && <span className="text-sm text-mint-600">{info}</span>}
            {error && <span className="text-sm text-red-600">{error}</span>}
        </div>
    );
}
