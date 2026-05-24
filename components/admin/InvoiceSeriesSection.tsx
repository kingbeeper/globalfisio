"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
    createInvoiceSeries,
    deleteInvoiceSeries,
    setDefaultSeries,
} from "@/lib/actions";

const inputClass =
    "w-full text-sm px-3 py-2 border-[1.5px] border-gray-200 rounded-xl bg-white text-ink-900 transition focus:outline-none focus:border-night-900 focus:shadow-[0_0_0_4px_var(--color-accent-400)]";

type SeriesRow = {
    id: string;
    code: string;
    description: string | null;
    nextNumber: number;
    isDefault: boolean;
};

export default function InvoiceSeriesSection({ series }: { series: SeriesRow[] }) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [pending, start] = useTransition();

    function handleCreate(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        const form = e.currentTarget;
        const data = new FormData(form);
        start(async () => {
            const res = await createInvoiceSeries(data);
            if (res?.ok) {
                form.reset();
                router.refresh();
            } else {
                setError(res?.error ?? "No se pudo crear la serie.");
            }
        });
    }

    function handleDelete(id: string) {
        if (!confirm("¿Eliminar esta serie?")) return;
        setError(null);
        start(async () => {
            const res = await deleteInvoiceSeries(id);
            if (res?.ok) router.refresh();
            else setError(res?.error ?? "No se pudo eliminar.");
        });
    }

    function handleSetDefault(id: string) {
        setError(null);
        start(async () => {
            await setDefaultSeries(id);
            router.refresh();
        });
    }

    return (
        <div>
            <ul className="divide-y divide-gray-100 mb-4">
                {series.length === 0 && (
                    <li className="py-3 text-sm text-ink-500">No hay series. Crea al menos una abajo.</li>
                )}
                {series.map(s => (
                    <li key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-ink-900">{s.code}</span>
                                {s.isDefault && (
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-mint-50 text-mint-600">Por defecto</span>
                                )}
                            </div>
                            <p className="text-xs text-ink-400 mt-0.5">
                                Próximo número: {s.nextNumber}
                                {s.description && <> · {s.description}</>}
                            </p>
                        </div>
                        <div className="flex gap-2">
                            {!s.isDefault && (
                                <button
                                    type="button"
                                    onClick={() => handleSetDefault(s.id)}
                                    disabled={pending}
                                    className="px-3 py-1.5 rounded-full text-sm font-medium border border-gray-200 text-ink-500 hover:border-night-900 hover:text-accent-600"
                                >
                                    Marcar por defecto
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => handleDelete(s.id)}
                                disabled={pending}
                                className="px-3 py-1.5 rounded-full text-sm font-medium border border-red-100 text-red-600 hover:bg-red-50"
                            >
                                Eliminar
                            </button>
                        </div>
                    </li>
                ))}
            </ul>

            <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto_auto_auto] items-end">
                <label>
                    <span className="block text-xs font-medium text-ink-500 mb-1">Código</span>
                    <input name="code" required placeholder="F2026" className={inputClass} />
                </label>
                <label>
                    <span className="block text-xs font-medium text-ink-500 mb-1">Descripción</span>
                    <input name="description" placeholder="Facturas ordinarias 2026" className={inputClass} />
                </label>
                <label>
                    <span className="block text-xs font-medium text-ink-500 mb-1">Próx. nº</span>
                    <input name="nextNumber" type="number" min={1} defaultValue={1} className={inputClass + " w-20"} />
                </label>
                <label className="flex items-center gap-1.5 text-sm text-ink-500 cursor-pointer">
                    <input type="checkbox" name="isDefault" className="accent-[color:var(--color-night-900)]" />
                    Por defecto
                </label>
                <button type="submit" disabled={pending} className="btn btn-primary btn-sm disabled:opacity-60">
                    {pending ? "Creando…" : "Crear serie"}
                </button>
            </form>
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>
    );
}
