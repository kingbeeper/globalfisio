"use client";

import Link from "next/link";
import { useTransition } from "react";
import { setAppointmentStatus } from "@/lib/actions";
import StatusBadge from "./StatusBadge";
import type { AppointmentStatusValue } from "@/lib/validators";

export type AppointmentRowData = {
    id: string;
    name: string;
    email: string;
    phone: string;
    service: string;
    preferredDate: string; // ISO string for client component
    status: AppointmentStatusValue;
    therapist?: { name: string; color: string } | null;
};

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
});

export default function AppointmentRow({ appt }: { appt: AppointmentRowData }) {
    const [pending, start] = useTransition();

    function changeStatus(status: AppointmentStatusValue) {
        start(async () => {
            await setAppointmentStatus(appt.id, status);
        });
    }

    return (
        <tr className={`border-t border-gray-100 ${pending ? "opacity-60" : ""}`}>
            <td className="px-4 py-3">
                <Link href={`/admin/citas/${appt.id}`} className="font-semibold text-ink-900 hover:text-accent-600">
                    {appt.name}
                </Link>
                <div className="text-xs text-ink-400">{appt.email} · {appt.phone}</div>
            </td>
            <td className="px-4 py-3 text-sm text-ink-500">{appt.service}</td>
            <td className="px-4 py-3 text-sm text-ink-500 whitespace-nowrap">
                {dateFmt.format(new Date(appt.preferredDate))}
            </td>
            <td className="px-4 py-3 text-sm">
                {appt.therapist ? (
                    <span className="inline-flex items-center gap-1.5 text-ink-700">
                        <span className="inline-block w-2 h-2 rounded-full" style={{ background: appt.therapist.color }} />
                        {appt.therapist.name}
                    </span>
                ) : (
                    <span className="text-ink-400 italic">sin asignar</span>
                )}
            </td>
            <td className="px-4 py-3"><StatusBadge status={appt.status} /></td>
            <td className="px-4 py-3 text-right">
                <div className="inline-flex gap-1">
                    {appt.status !== "CONFIRMED" && (
                        <button
                            type="button"
                            disabled={pending}
                            onClick={() => changeStatus("CONFIRMED")}
                            className="text-xs px-2.5 py-1 rounded-full bg-mint-50 text-mint-600 font-semibold hover:bg-mint-100 disabled:opacity-50"
                            title="Confirmar"
                        >
                            ✓ Confirmar
                        </button>
                    )}
                    {appt.status !== "CANCELLED" && (
                        <button
                            type="button"
                            disabled={pending}
                            onClick={() => changeStatus("CANCELLED")}
                            className="text-xs px-2.5 py-1 rounded-full bg-red-50 text-red-700 font-semibold hover:bg-red-100 disabled:opacity-50"
                            title="Cancelar"
                        >
                            ✕ Cancelar
                        </button>
                    )}
                    {appt.status === "CONFIRMED" && (
                        <button
                            type="button"
                            disabled={pending}
                            onClick={() => changeStatus("COMPLETED")}
                            className="text-xs px-2.5 py-1 rounded-full bg-cream text-night-900 font-semibold hover:bg-night-900/5 disabled:opacity-50"
                            title="Completar"
                        >
                            ★ Completar
                        </button>
                    )}
                </div>
            </td>
        </tr>
    );
}
