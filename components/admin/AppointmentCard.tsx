"use client";

import Link from "next/link";
import { useTransition } from "react";
import { setAppointmentStatus } from "@/lib/actions";
import StatusBadge from "./StatusBadge";
import type { AppointmentRowData } from "./AppointmentRow";
import type { AppointmentStatusValue } from "@/lib/validators";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
});

export default function AppointmentCard({ appt }: { appt: AppointmentRowData }) {
    const [pending, start] = useTransition();

    function changeStatus(status: AppointmentStatusValue) {
        start(async () => {
            await setAppointmentStatus(appt.id, status);
        });
    }

    return (
        <li className={`p-4 ${pending ? "opacity-60" : ""}`}>
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <Link
                        href={`/admin/citas/${appt.id}`}
                        className="font-semibold text-ink-900 hover:text-accent-600 break-words"
                    >
                        {appt.name}
                    </Link>
                    <p className="text-xs text-ink-400 break-all">{appt.email}</p>
                    <p className="text-xs text-ink-400">{appt.phone}</p>
                </div>
                <StatusBadge status={appt.status} size="sm" />
            </div>

            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-500">
                <span>{appt.service}</span>
                <span className="text-ink-400">·</span>
                <span>{dateFmt.format(new Date(appt.preferredDate))}</span>
            </div>
            {appt.therapist && (
                <div className="mt-1 text-xs text-ink-500 inline-flex items-center gap-1.5">
                    <span className="inline-block w-2 h-2 rounded-full" style={{ background: appt.therapist.color }} />
                    {appt.therapist.name}
                </div>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
                {appt.status !== "CONFIRMED" && (
                    <button
                        type="button"
                        disabled={pending}
                        onClick={() => changeStatus("CONFIRMED")}
                        className="flex-1 min-w-[120px] text-xs px-3 py-2 rounded-full bg-mint-50 text-mint-600 font-semibold hover:bg-mint-100 disabled:opacity-50"
                    >
                        ✓ Confirmar
                    </button>
                )}
                {appt.status !== "CANCELLED" && (
                    <button
                        type="button"
                        disabled={pending}
                        onClick={() => changeStatus("CANCELLED")}
                        className="flex-1 min-w-[120px] text-xs px-3 py-2 rounded-full bg-red-50 text-red-700 font-semibold hover:bg-red-100 disabled:opacity-50"
                    >
                        ✕ Cancelar
                    </button>
                )}
                {appt.status === "CONFIRMED" && (
                    <button
                        type="button"
                        disabled={pending}
                        onClick={() => changeStatus("COMPLETED")}
                        className="flex-1 min-w-[120px] text-xs px-3 py-2 rounded-full bg-cream text-night-900 font-semibold hover:bg-night-900/5 disabled:opacity-50"
                    >
                        ★ Completar
                    </button>
                )}
            </div>
        </li>
    );
}
