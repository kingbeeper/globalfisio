"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteClinicalNote, saveClinicalNote } from "@/lib/actions";

const fieldClass =
    "w-full text-sm px-4 py-3 border-[1.5px] border-gray-200 rounded-2xl bg-white text-ink-900 transition focus:outline-none focus:border-night-900 focus:shadow-[0_0_0_4px_var(--color-accent-400)] resize-y min-h-[90px]";

export type ClinicalNoteValues = {
    appointmentId: string;
    hasNote: boolean;
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
};

export default function ClinicalNoteForm({ initial }: { initial: ClinicalNoteValues }) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [savedMsg, setSavedMsg] = useState<string | null>(null);
    const [pending, start] = useTransition();

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setSavedMsg(null);
        const data = new FormData(e.currentTarget);
        start(async () => {
            const res = await saveClinicalNote(initial.appointmentId, data);
            if (res && !res.ok) {
                setError(res.error ?? "No se pudo guardar la nota.");
            } else {
                setSavedMsg("Nota guardada.");
                router.refresh();
            }
        });
    }

    function handleDelete() {
        if (!confirm("¿Eliminar la nota clínica de esta sesión?")) return;
        start(async () => {
            await deleteClinicalNote(initial.appointmentId);
            router.refresh();
        });
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="grid gap-4 bg-white p-6 md:p-7 rounded-3xl border border-gray-100"
        >
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-display font-bold">Nota clínica (SOAP)</h2>
                    <p className="text-xs text-ink-400 mt-0.5">
                        Subjetivo · Objetivo · Análisis · Plan. Visible solo para el equipo.
                    </p>
                </div>
                {initial.hasNote && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-mint-600 bg-mint-50 px-2.5 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 bg-mint-500 rounded-full" />
                        Guardada
                    </span>
                )}
            </div>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    <strong className="text-night-900">S</strong>ubjetivo · qué cuenta el paciente
                </span>
                <textarea
                    name="subjective"
                    defaultValue={initial.subjective}
                    placeholder="Refiere dolor en zona lumbar al despertarse, mejora con el movimiento…"
                    className={fieldClass}
                />
            </label>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    <strong className="text-night-900">O</strong>bjetivo · hallazgos exploratorios
                </span>
                <textarea
                    name="objective"
                    defaultValue={initial.objective}
                    placeholder="Limitación flexión lumbar 30°, dolor a la palpación L4-L5, fuerza conservada…"
                    className={fieldClass}
                />
            </label>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    <strong className="text-night-900">A</strong>nálisis · razonamiento clínico
                </span>
                <textarea
                    name="assessment"
                    defaultValue={initial.assessment}
                    placeholder="Cuadro compatible con lumbalgia mecánica de origen miofascial…"
                    className={fieldClass}
                />
            </label>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    <strong className="text-night-900">P</strong>lan · próximos pasos
                </span>
                <textarea
                    name="plan"
                    defaultValue={initial.plan}
                    placeholder="2 sesiones por semana de terapia manual + ejercicios pautados. Reevaluar en 4 sesiones."
                    className={fieldClass}
                />
            </label>

            <div className="flex flex-wrap gap-3 items-center pt-1">
                <button type="submit" disabled={pending} className="btn btn-primary btn-sm disabled:opacity-60">
                    {pending ? "Guardando…" : "Guardar nota"}
                </button>
                {initial.hasNote && (
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={pending}
                        className="text-sm text-red-600 hover:text-red-700"
                    >
                        Eliminar nota
                    </button>
                )}
                {savedMsg && <span className="text-sm text-mint-600">{savedMsg}</span>}
                {error && <span className="text-sm text-red-600">{error}</span>}
            </div>
        </form>
    );
}
