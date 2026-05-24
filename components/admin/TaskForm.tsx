"use client";

import { useRef, useState, useTransition } from "react";
import { createTask } from "@/lib/actions";

const inputClass =
    "w-full text-sm px-3 py-2 border-[1.5px] border-gray-200 rounded-xl bg-white focus:outline-none focus:border-night-900";

export default function TaskForm({
    patientEmail,
    compact = false,
}: {
    patientEmail?: string;
    compact?: boolean;
}) {
    const formRef = useRef<HTMLFormElement>(null);
    const [pending, start] = useTransition();
    const [error, setError] = useState<string | null>(null);

    function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        const data = new FormData(e.currentTarget);
        start(async () => {
            const res = await createTask(data);
            if (res && !res.ok) setError(res.error ?? "No se pudo crear.");
            else formRef.current?.reset();
        });
    }

    return (
        <form
            ref={formRef}
            onSubmit={onSubmit}
            className={`grid gap-2 ${compact ? "" : "bg-white p-4 rounded-2xl border border-gray-100"}`}
        >
            <input type="text" name="title" required placeholder="Nueva tarea…" className={inputClass} />
            {!compact && (
                <textarea
                    name="description"
                    rows={2}
                    placeholder="Notas (opcional)"
                    className={`${inputClass} resize-y min-h-[60px]`}
                />
            )}
            <div className="flex flex-wrap gap-2 items-center">
                <input
                    type="datetime-local"
                    name="dueDate"
                    aria-label="Fecha límite"
                    className={`${inputClass} flex-1 min-w-0`}
                />
                {!patientEmail && (
                    <input
                        type="email"
                        name="patientEmail"
                        placeholder="email del paciente (opcional)"
                        className={`${inputClass} flex-1 min-w-0`}
                    />
                )}
                {patientEmail && <input type="hidden" name="patientEmail" value={patientEmail} />}
                <button
                    type="submit"
                    disabled={pending}
                    className="btn btn-primary btn-sm whitespace-nowrap disabled:opacity-60"
                >
                    {pending ? "…" : "Añadir"}
                </button>
            </div>
            {error && <span className="text-xs text-red-600">{error}</span>}
        </form>
    );
}
