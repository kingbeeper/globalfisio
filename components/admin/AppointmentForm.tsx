"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
    createAppointment,
    updateAppointment,
    deleteAppointment,
} from "@/lib/actions";
import { services } from "@/lib/data";
import { APPOINTMENT_STATUSES, type AppointmentStatusValue } from "@/lib/validators";

const inputClass =
    "w-full text-base px-4 py-3 border-[1.5px] border-gray-200 rounded-2xl bg-white text-ink-900 transition focus:outline-none focus:border-night-900 focus:shadow-[0_0_0_4px_var(--color-accent-400)]";

const STATUS_LABELS: Record<AppointmentStatusValue, string> = {
    PENDING: "Pendiente",
    CONFIRMED: "Confirmada",
    CANCELLED: "Cancelada",
    COMPLETED: "Completada",
};

export type AppointmentFormValues = {
    id?: string;
    name: string;
    email: string;
    phone: string;
    service: string;
    preferredDate: string; // local datetime "YYYY-MM-DDTHH:mm"
    message: string;
    status: AppointmentStatusValue;
    adminNotes: string;
    therapistId: string;
};

export type TherapistOption = {
    id: string;
    name: string;
    color: string;
};

export default function AppointmentForm({
    initial,
    therapists = [],
}: {
    initial: AppointmentFormValues;
    therapists?: TherapistOption[];
}) {
    const router = useRouter();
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
                ? await updateAppointment(initial.id!, data)
                : await createAppointment(data);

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
        if (!confirm("¿Eliminar esta cita? Esta acción no se puede deshacer.")) return;
        start(async () => {
            await deleteAppointment(initial.id!);
        });
    }

    return (
        <form onSubmit={handleSubmit} className="grid gap-5 bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-[0_2px_8px_rgba(31,45,61,0.04)]">
            <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Nombre completo</span>
                    <input name="name" required defaultValue={initial.name} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Email</span>
                    <input type="email" name="email" required defaultValue={initial.email} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Teléfono</span>
                    <input
                        type="tel"
                        name="phone"
                        required
                        pattern="^[\d\s+()-]{9,}$"
                        defaultValue={initial.phone}
                        className={inputClass}
                    />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Servicio</span>
                    <select name="service" required defaultValue={initial.service} className={inputClass}>
                        <option value="" disabled>Selecciona…</option>
                        {services.map(s => <option key={s.title}>{s.title}</option>)}
                    </select>
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Fecha y hora</span>
                    <input
                        type="datetime-local"
                        name="preferredDate"
                        required
                        defaultValue={initial.preferredDate}
                        className={inputClass}
                    />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Estado</span>
                    <select name="status" defaultValue={initial.status} className={inputClass}>
                        {APPOINTMENT_STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                    </select>
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">
                        Fisioterapeuta <span className="font-normal text-ink-400">(opcional)</span>
                    </span>
                    <select name="therapistId" defaultValue={initial.therapistId} className={inputClass}>
                        <option value="">Sin asignar</option>
                        {therapists.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                    </select>
                </label>
            </div>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    Mensaje del paciente <span className="font-normal text-ink-400">(opcional)</span>
                </span>
                <textarea
                    name="message"
                    rows={3}
                    defaultValue={initial.message}
                    className={`${inputClass} resize-y min-h-[80px]`}
                />
            </label>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    Notas internas <span className="font-normal text-ink-400">(no visibles para el paciente)</span>
                </span>
                <textarea
                    name="adminNotes"
                    rows={3}
                    defaultValue={initial.adminNotes}
                    className={`${inputClass} resize-y min-h-[80px]`}
                />
            </label>

            <div className="flex flex-wrap gap-3 items-center pt-2">
                <button type="submit" disabled={pending} className="btn btn-primary btn-lg disabled:opacity-60">
                    {pending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear cita"}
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
