"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
    convertWaitlistToAppointment,
    deleteWaitlistEntry,
    proposeWaitlistDate,
    resetWaitlistNotified,
} from "@/lib/actions";

type Mode = null | "confirm" | "propose";

export default function WaitlistRowActions({
    id,
    notified,
    proposalStatus,
    converted,
    defaultDate,
}: {
    id: string;
    notified: boolean;
    proposalStatus: string | null;
    converted: boolean;
    defaultDate?: string | null;
}) {
    const router = useRouter();
    const [mode, setMode] = useState<Mode>(null);
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const [pending, start] = useTransition();
    const isPendingProposal = proposalStatus === "PENDING";

    function handleDelete() {
        if (!confirm("¿Eliminar esta entrada de la lista?")) return;
        start(async () => {
            await deleteWaitlistEntry(id);
            router.refresh();
        });
    }

    function handleReset() {
        start(async () => {
            await resetWaitlistNotified(id);
            router.refresh();
        });
    }

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setInfo(null);
        const form = new FormData(e.currentTarget);
        const dateValue = String(form.get("dateTime") ?? "");
        if (!dateValue) {
            setError("Indica fecha y hora.");
            return;
        }
        const dt = new Date(dateValue);
        if (Number.isNaN(dt.getTime())) {
            setError("Fecha no válida.");
            return;
        }
        start(async () => {
            const res = mode === "confirm"
                ? await convertWaitlistToAppointment(id, dt.toISOString())
                : await proposeWaitlistDate(id, dt.toISOString());
            if (res?.ok) {
                setInfo(mode === "confirm" ? "Cita creada y cliente notificado." : "Propuesta enviada al cliente.");
                setMode(null);
                router.refresh();
            } else {
                setError(res?.error ?? "No se pudo guardar.");
            }
        });
    }

    if (converted) {
        return (
            <div className="text-xs font-bold uppercase tracking-wider text-mint-600">
                Convertida en cita
            </div>
        );
    }

    return (
        <div className="flex flex-wrap gap-2 text-sm">
            {mode === null && (
                <>
                    <button
                        type="button"
                        onClick={() => { setMode("confirm"); setError(null); setInfo(null); }}
                        disabled={pending}
                        className="px-3 py-1.5 font-bold uppercase tracking-wider text-xs bg-night-900 text-accent-500 hover:bg-accent-500 hover:text-night-900 transition disabled:opacity-60"
                    >
                        Confirmar cita
                    </button>
                    <button
                        type="button"
                        onClick={() => { setMode("propose"); setError(null); setInfo(null); }}
                        disabled={pending || isPendingProposal}
                        title={isPendingProposal ? "Ya hay una propuesta pendiente" : ""}
                        className="px-3 py-1.5 font-bold uppercase tracking-wider text-xs border border-night-900 text-night-900 hover:bg-cream transition disabled:opacity-50"
                    >
                        Proponer fecha
                    </button>
                    {(notified || isPendingProposal) && (
                        <button
                            type="button"
                            onClick={handleReset}
                            disabled={pending}
                            className="px-3 py-1.5 font-medium border border-gray-200 text-ink-500 hover:border-night-900 hover:text-night-900 transition disabled:opacity-60"
                        >
                            Reactivar
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={pending}
                        className="px-3 py-1.5 font-medium border border-red-100 text-red-600 hover:bg-red-50 transition disabled:opacity-60"
                    >
                        Eliminar
                    </button>
                    {info && <span className="text-xs text-mint-600 self-center">{info}</span>}
                </>
            )}

            {mode !== null && (
                <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
                    <input
                        type="datetime-local"
                        name="dateTime"
                        defaultValue={defaultDate ?? ""}
                        required
                        className="text-sm px-3 py-1.5 border-[1.5px] border-ink-900/15 focus:outline-none focus:border-night-900"
                    />
                    <button
                        type="submit"
                        disabled={pending}
                        className="px-3 py-1.5 font-bold uppercase tracking-wider text-xs bg-night-900 text-accent-500 hover:bg-accent-500 hover:text-night-900 transition disabled:opacity-60"
                    >
                        {pending ? "Procesando…" : mode === "confirm" ? "Crear cita" : "Enviar propuesta"}
                    </button>
                    <button
                        type="button"
                        onClick={() => { setMode(null); setError(null); }}
                        disabled={pending}
                        className="px-3 py-1.5 text-sm text-ink-500 hover:text-ink-900"
                    >
                        Cancelar
                    </button>
                    {error && <span className="text-xs text-red-600">{error}</span>}
                </form>
            )}
        </div>
    );
}
