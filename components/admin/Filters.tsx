"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { APPOINTMENT_STATUSES } from "@/lib/validators";

const STATUS_LABEL: Record<string, string> = {
    ALL: "Todos",
    PENDING: "Pendientes",
    CONFIRMED: "Confirmadas",
    CANCELLED: "Canceladas",
    COMPLETED: "Completadas",
};

type TherapistOption = { id: string; name: string; color: string };

export default function Filters({ therapists = [] }: { therapists?: TherapistOption[] }) {
    const router = useRouter();
    const sp = useSearchParams();
    const [pending, start] = useTransition();

    const currentStatus = sp.get("status") ?? "ALL";
    const currentQ = sp.get("q") ?? "";
    const currentRange = sp.get("range") ?? "ALL";

    function update(key: string, value: string) {
        const params = new URLSearchParams(sp.toString());
        if (!value || value === "ALL") params.delete(key);
        else params.set(key, value);
        start(() => router.push(`/admin/citas?${params.toString()}`));
    }

    return (
        <div className="grid gap-3 md:flex md:items-center md:gap-3 bg-white rounded-2xl border border-gray-100 p-3 md:p-4">
            <label className="flex-1 min-w-0">
                <span className="sr-only">Buscar</span>
                <input
                    type="search"
                    defaultValue={currentQ}
                    placeholder="Buscar por nombre, email o teléfono…"
                    className="w-full text-sm px-4 py-2.5 border-[1.5px] border-gray-200 rounded-xl focus:outline-none focus:border-night-900"
                    onChange={e => {
                        const value = e.target.value;
                        const params = new URLSearchParams(sp.toString());
                        if (!value) params.delete("q");
                        else params.set("q", value);
                        start(() => router.push(`/admin/citas?${params.toString()}`));
                    }}
                />
            </label>

            <select
                value={currentStatus}
                onChange={e => update("status", e.target.value)}
                className="text-sm px-3 py-2.5 border-[1.5px] border-gray-200 rounded-xl bg-white focus:outline-none focus:border-night-900"
            >
                <option value="ALL">{STATUS_LABEL.ALL}</option>
                {APPOINTMENT_STATUSES.map(s => (
                    <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                ))}
            </select>

            <select
                value={currentRange}
                onChange={e => update("range", e.target.value)}
                className="text-sm px-3 py-2.5 border-[1.5px] border-gray-200 rounded-xl bg-white focus:outline-none focus:border-night-900"
            >
                <option value="ALL">Cualquier fecha</option>
                <option value="TODAY">Hoy</option>
                <option value="WEEK">Esta semana</option>
                <option value="UPCOMING">Próximas</option>
                <option value="PAST">Pasadas</option>
            </select>

            {therapists.length > 0 && (
                <select
                    value={sp.get("therapist") ?? "ALL"}
                    onChange={e => update("therapist", e.target.value)}
                    className="text-sm px-3 py-2.5 border-[1.5px] border-gray-200 rounded-xl bg-white focus:outline-none focus:border-night-900"
                >
                    <option value="ALL">Todos los fisios</option>
                    <option value="UNASSIGNED">Sin asignar</option>
                    {therapists.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                </select>
            )}

            <span className={`text-xs text-ink-400 ${pending ? "" : "invisible"}`}>cargando…</span>
        </div>
    );
}
