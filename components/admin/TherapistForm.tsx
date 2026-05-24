"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
    createTherapist,
    deleteTherapist,
    updateTherapist,
} from "@/lib/actions";

const inputClass =
    "w-full text-sm px-4 py-2.5 border-[1.5px] border-gray-200 rounded-xl bg-white text-ink-900 transition focus:outline-none focus:border-night-900 focus:shadow-[0_0_0_4px_var(--color-accent-400)]";

export type TherapistFormValues = {
    id?: string;
    name: string;
    email: string;
    color: string;
    specialty: string;
    bio: string;
    isActive: boolean;
};

const colorPresets = [
    "#4A90C2", // brand
    "#7FCAA8", // mint
    "#F4A261", // warm
    "#E76F51", // coral
    "#8B5CF6", // purple
    "#06B6D4", // cyan
];

export default function TherapistForm({ initial }: { initial: TherapistFormValues }) {
    const router = useRouter();
    const [color, setColor] = useState(initial.color);
    const [error, setError] = useState<string | null>(null);
    const [savedMsg, setSavedMsg] = useState<string | null>(null);
    const [pending, start] = useTransition();
    const isEdit = !!initial.id;

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setSavedMsg(null);
        const data = new FormData(e.currentTarget);

        start(async () => {
            const result = isEdit
                ? await updateTherapist(initial.id!, data)
                : await createTherapist(data);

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
        if (!confirm("¿Eliminar este fisioterapeuta? Las citas asignadas quedarán sin fisio.")) return;
        start(async () => {
            await deleteTherapist(initial.id!);
        });
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="grid gap-5 bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-[0_2px_8px_rgba(31,45,61,0.04)]"
        >
            <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Nombre</span>
                    <input name="name" required defaultValue={initial.name} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">
                        Email <span className="font-normal text-ink-400">(opcional)</span>
                    </span>
                    <input type="email" name="email" defaultValue={initial.email} className={inputClass} />
                </label>
            </div>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    Especialidad <span className="font-normal text-ink-400">(opcional)</span>
                </span>
                <input
                    name="specialty"
                    defaultValue={initial.specialty}
                    placeholder="Ej. Fisioterapia deportiva · Punción seca"
                    className={inputClass}
                />
            </label>

            <div>
                <span className="block text-sm font-medium text-ink-900 mb-1.5">Color en el calendario</span>
                <div className="flex flex-wrap gap-2 items-center">
                    {colorPresets.map(c => (
                        <button
                            key={c}
                            type="button"
                            aria-label={`Color ${c}`}
                            onClick={() => setColor(c)}
                            className={[
                                "w-9 h-9 rounded-full border-2 transition",
                                color === c ? "border-ink-900 scale-110" : "border-white hover:scale-105",
                            ].join(" ")}
                            style={{ background: c }}
                        />
                    ))}
                    <label className="ml-2 inline-flex items-center gap-2 text-sm text-ink-500">
                        <input
                            type="color"
                            name="color"
                            value={color}
                            onChange={e => setColor(e.target.value)}
                            className="w-9 h-9 p-0 border-0 rounded-full cursor-pointer"
                        />
                        Personalizado
                    </label>
                </div>
            </div>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    Bio <span className="font-normal text-ink-400">(opcional, mostrado al equipo)</span>
                </span>
                <textarea
                    name="bio"
                    rows={3}
                    defaultValue={initial.bio}
                    className={`${inputClass} resize-y min-h-[80px]`}
                />
            </label>

            <label className="flex items-center gap-2.5 text-sm text-ink-700">
                <input
                    type="checkbox"
                    name="isActive"
                    defaultChecked={initial.isActive}
                    className="accent-[color:var(--color-night-900)]"
                />
                Activo (aparece en selectores de cita y calendario)
            </label>

            <div className="flex flex-wrap gap-3 items-center pt-2">
                <button
                    type="submit"
                    disabled={pending}
                    className="btn btn-primary btn-lg disabled:opacity-60"
                >
                    {pending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear fisioterapeuta"}
                </button>
                {isEdit && (
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={pending}
                        className="btn btn-ghost text-red-600 border-red-100 hover:bg-red-50 hover:border-red-200 hover:text-red-700"
                    >
                        Eliminar
                    </button>
                )}
                {savedMsg && <span className="text-sm text-mint-600">{savedMsg}</span>}
                {error && <span className="text-sm text-red-600">{error}</span>}
            </div>
        </form>
    );
}
