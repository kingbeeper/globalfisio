"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { generateInvoiceFromAppointment } from "@/lib/actions";

export default function GenerateInvoiceButton({
    appointmentId,
    existingInvoiceId,
}: {
    appointmentId: string;
    existingInvoiceId: string | null;
}) {
    const [error, setError] = useState<string | null>(null);
    const [pending, start] = useTransition();

    if (existingInvoiceId) {
        return (
            <Link
                href={`/admin/facturas/${existingInvoiceId}`}
                className="btn btn-ghost"
            >
                Abrir factura asociada →
            </Link>
        );
    }

    function handleGenerate() {
        setError(null);
        start(async () => {
            const res = await generateInvoiceFromAppointment(appointmentId);
            if (res && "ok" in res && !res.ok) {
                setError(res.error ?? "No se pudo generar.");
            }
            // success path triggers a redirect from the server action
        });
    }

    return (
        <div className="flex items-center gap-3">
            <button onClick={handleGenerate} disabled={pending} className="btn btn-primary btn-sm disabled:opacity-60">
                {pending ? "Generando…" : "Generar factura"}
            </button>
            {error && <span className="text-sm text-red-600">{error}</span>}
        </div>
    );
}
