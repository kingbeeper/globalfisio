"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
    createInvoiceDraft,
    deleteInvoice,
    updateInvoiceDraft,
} from "@/lib/actions";
import { formatCents, parseEurosToCents } from "@/lib/money";
import { INVOICE_KINDS, type InvoiceKindValue } from "@/lib/validators";

const inputClass =
    "w-full text-base px-4 py-3 border-[1.5px] border-gray-200 rounded-2xl bg-white text-ink-900 transition focus:outline-none focus:border-night-900 focus:shadow-[0_0_0_4px_var(--color-accent-400)]";

const lineInputClass =
    "w-full text-sm px-3 py-2 border-[1.5px] border-gray-200 rounded-xl bg-white text-ink-900 transition focus:outline-none focus:border-night-900 focus:shadow-[0_0_0_4px_var(--color-accent-400)]";

const KIND_LABELS: Record<InvoiceKindValue, string> = {
    ORDINARY: "Ordinaria",
    SIMPLIFIED: "Simplificada",
    RECTIFICATIVA: "Rectificativa",
};

type SeriesOption = {
    id: string;
    code: string;
    isDefault: boolean;
};

type LineDraft = {
    description: string;
    quantity: number;
    unitPriceEuros: string;
    vatRatePct: number;
};

export type InvoiceFormInitial = {
    id?: string;
    seriesId: string;
    kind: InvoiceKindValue;
    customerName: string;
    customerNif: string;
    customerEmail: string;
    customerAddress: string;
    vatExemptReason: string;
    notes: string;
    appointmentId: string;
    rectifiesId: string;
    lines: LineDraft[];
    editable: boolean;
};

function emptyLine(): LineDraft {
    return { description: "", quantity: 1, unitPriceEuros: "0,00", vatRatePct: 0 };
}

export default function InvoiceForm({
    initial,
    seriesOptions,
}: {
    initial: InvoiceFormInitial;
    seriesOptions: SeriesOption[];
}) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [savedMsg, setSavedMsg] = useState<string | null>(null);
    const [pending, start] = useTransition();
    const [lines, setLines] = useState<LineDraft[]>(
        initial.lines.length > 0 ? initial.lines : [emptyLine()]
    );
    const isEdit = !!initial.id;
    const { editable } = initial;

    const totals = useMemo(() => {
        let subtotal = 0;
        let vat = 0;
        for (const l of lines) {
            const cents = parseEurosToCents(l.unitPriceEuros) ?? 0;
            const lineTotal = l.quantity * cents;
            subtotal += lineTotal;
            vat += Math.round((lineTotal * l.vatRatePct) / 100);
        }
        return { subtotal, vat, total: subtotal + vat };
    }, [lines]);

    function updateLine(idx: number, patch: Partial<LineDraft>) {
        setLines(prev => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
    }

    function addLine() {
        setLines(prev => [...prev, emptyLine()]);
    }

    function removeLine(idx: number) {
        setLines(prev => (prev.length === 1 ? prev : prev.filter((_, i) => i !== idx)));
    }

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setSavedMsg(null);
        const data = new FormData(e.currentTarget);

        const linesPayload = lines.map(l => ({
            description: l.description.trim(),
            quantity: Number(l.quantity) || 0,
            unitPriceCents: parseEurosToCents(l.unitPriceEuros) ?? 0,
            vatRatePct: Number(l.vatRatePct) || 0,
        }));
        data.set("linesJson", JSON.stringify(linesPayload));

        start(async () => {
            const result = isEdit
                ? await updateInvoiceDraft(initial.id!, data)
                : await createInvoiceDraft(data);
            if (result && "ok" in result && !result.ok) {
                setError(result.error ?? "No se pudo guardar.");
            } else if (isEdit) {
                setSavedMsg("Cambios guardados.");
                router.refresh();
            }
        });
    }

    function handleDelete() {
        if (!initial.id) return;
        if (!confirm("¿Eliminar este borrador?")) return;
        start(async () => {
            await deleteInvoice(initial.id!);
        });
    }

    return (
        <form onSubmit={handleSubmit} className="grid gap-5 bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-[0_2px_8px_rgba(31,45,61,0.04)]">
            <input type="hidden" name="appointmentId" value={initial.appointmentId} />
            <input type="hidden" name="rectifiesId" value={initial.rectifiesId} />

            <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Serie</span>
                    <select name="seriesId" required defaultValue={initial.seriesId} disabled={!editable} className={inputClass}>
                        {seriesOptions.length === 0 && <option value="">Sin series — créalas en Configuración</option>}
                        {seriesOptions.map(s => (
                            <option key={s.id} value={s.id}>{s.code}{s.isDefault ? " (por defecto)" : ""}</option>
                        ))}
                    </select>
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Tipo</span>
                    <select name="kind" defaultValue={initial.kind} disabled={!editable} className={inputClass}>
                        {INVOICE_KINDS.map(k => <option key={k} value={k}>{KIND_LABELS[k]}</option>)}
                    </select>
                </label>
            </div>

            <fieldset className="grid gap-5 md:grid-cols-2 border-t border-gray-100 pt-5">
                <legend className="text-sm font-semibold text-ink-900 px-2">Cliente</legend>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Nombre / razón social</span>
                    <input name="customerName" required defaultValue={initial.customerName} disabled={!editable} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">NIF <span className="font-normal text-ink-400">(opcional para simplificadas)</span></span>
                    <input name="customerNif" defaultValue={initial.customerNif} disabled={!editable} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Email</span>
                    <input type="email" name="customerEmail" defaultValue={initial.customerEmail} disabled={!editable} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Dirección</span>
                    <input name="customerAddress" defaultValue={initial.customerAddress} disabled={!editable} className={inputClass} />
                </label>
            </fieldset>

            <fieldset className="border-t border-gray-100 pt-5">
                <legend className="text-sm font-semibold text-ink-900 px-2">Líneas</legend>
                <div className="grid gap-2">
                    {lines.map((l, i) => (
                        <div key={i} className="grid gap-2 sm:grid-cols-[3fr_0.7fr_1.2fr_0.8fr_1.2fr_auto] items-end">
                            <label>
                                <span className="block text-xs font-medium text-ink-500 mb-1">Concepto</span>
                                <input
                                    value={l.description}
                                    onChange={e => updateLine(i, { description: e.target.value })}
                                    disabled={!editable}
                                    required
                                    placeholder="Sesión de fisioterapia"
                                    className={lineInputClass}
                                />
                            </label>
                            <label>
                                <span className="block text-xs font-medium text-ink-500 mb-1">Cant.</span>
                                <input
                                    type="number"
                                    min={1}
                                    value={l.quantity}
                                    onChange={e => updateLine(i, { quantity: Number(e.target.value) || 1 })}
                                    disabled={!editable}
                                    className={lineInputClass}
                                />
                            </label>
                            <label>
                                <span className="block text-xs font-medium text-ink-500 mb-1">Precio (€)</span>
                                <input
                                    value={l.unitPriceEuros}
                                    onChange={e => updateLine(i, { unitPriceEuros: e.target.value })}
                                    disabled={!editable}
                                    placeholder="45,00"
                                    className={lineInputClass}
                                />
                            </label>
                            <label>
                                <span className="block text-xs font-medium text-ink-500 mb-1">IVA %</span>
                                <select
                                    value={l.vatRatePct}
                                    onChange={e => updateLine(i, { vatRatePct: Number(e.target.value) })}
                                    disabled={!editable}
                                    className={lineInputClass}
                                >
                                    <option value={0}>0% (exento)</option>
                                    <option value={4}>4%</option>
                                    <option value={10}>10%</option>
                                    <option value={21}>21%</option>
                                </select>
                            </label>
                            <div className="text-sm text-ink-500 pb-2">
                                <div className="text-xs text-ink-400">Subtotal</div>
                                <div className="font-mono">{formatCents(l.quantity * (parseEurosToCents(l.unitPriceEuros) ?? 0))}</div>
                            </div>
                            <button
                                type="button"
                                onClick={() => removeLine(i)}
                                disabled={!editable || lines.length === 1}
                                className="text-xs text-red-600 hover:text-red-700 disabled:opacity-30 pb-3"
                                aria-label={`Eliminar línea ${i + 1}`}
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
                {editable && (
                    <button type="button" onClick={addLine} className="mt-3 text-sm font-medium text-night-900 hover:text-accent-600">
                        + Añadir línea
                    </button>
                )}
            </fieldset>

            <div className="grid gap-2 ml-auto w-full max-w-sm text-sm">
                <div className="flex justify-between text-ink-500"><span>Base imponible</span><span className="font-mono">{formatCents(totals.subtotal)}</span></div>
                <div className="flex justify-between text-ink-500"><span>IVA</span><span className="font-mono">{formatCents(totals.vat)}</span></div>
                <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-ink-900 text-base"><span>Total</span><span className="font-mono">{formatCents(totals.total)}</span></div>
            </div>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    Razón de exención de IVA <span className="font-normal text-ink-400">(si aplica)</span>
                </span>
                <input
                    name="vatExemptReason"
                    defaultValue={initial.vatExemptReason || "Art. 20.Uno.3 LIVA (servicios de asistencia sanitaria)"}
                    disabled={!editable}
                    className={inputClass}
                />
            </label>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">Notas <span className="font-normal text-ink-400">(opcional)</span></span>
                <textarea name="notes" rows={3} defaultValue={initial.notes} disabled={!editable} className={`${inputClass} resize-y min-h-[80px]`} />
            </label>

            <div className="flex flex-wrap gap-3 items-center pt-2">
                {editable && (
                    <button type="submit" disabled={pending} className="btn btn-primary btn-lg disabled:opacity-60">
                        {pending ? "Guardando…" : isEdit ? "Guardar borrador" : "Crear borrador"}
                    </button>
                )}
                {isEdit && editable && (
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={pending}
                        className="btn btn-ghost text-red-600 border-red-100 hover:bg-red-50 hover:border-red-200 hover:text-red-700"
                    >
                        Eliminar borrador
                    </button>
                )}
                {!editable && (
                    <p className="text-sm text-ink-500 italic">Factura emitida — no se puede editar. Para corregir, crea una rectificativa.</p>
                )}
                {savedMsg && <span className="text-sm text-mint-600">{savedMsg}</span>}
                {error && <span className="text-sm text-red-600">{error}</span>}
            </div>
        </form>
    );
}
