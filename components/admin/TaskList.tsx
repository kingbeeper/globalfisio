"use client";

import Link from "next/link";
import { useTransition } from "react";
import { deleteTask, toggleTask } from "@/lib/actions";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
});

export type TaskListItem = {
    id: string;
    title: string;
    description: string | null;
    dueDate: string | null; // ISO string for client component
    completed: boolean;
    patientEmail: string | null;
};

export default function TaskList({
    tasks,
    showPatient = true,
    emptyText = "No hay tareas pendientes.",
}: {
    tasks: TaskListItem[];
    showPatient?: boolean;
    emptyText?: string;
}) {
    const [pending, start] = useTransition();

    if (tasks.length === 0) {
        return <p className="text-sm text-ink-400 py-2">{emptyText}</p>;
    }

    function onToggle(id: string) {
        start(async () => {
            await toggleTask(id);
        });
    }

    function onDelete(id: string) {
        if (!confirm("¿Eliminar esta tarea?")) return;
        start(async () => {
            await deleteTask(id);
        });
    }

    const now = Date.now();

    return (
        <ul className={`divide-y divide-gray-100 ${pending ? "opacity-70" : ""}`}>
            {tasks.map(t => {
                const due = t.dueDate ? new Date(t.dueDate) : null;
                const overdue = !t.completed && due && due.getTime() < now;
                return (
                    <li key={t.id} className="flex items-start gap-3 py-3">
                        <button
                            type="button"
                            onClick={() => onToggle(t.id)}
                            disabled={pending}
                            aria-label={t.completed ? "Marcar como pendiente" : "Marcar como completada"}
                            className={[
                                "mt-0.5 w-5 h-5 rounded-md border-[1.5px] flex items-center justify-center transition",
                                t.completed
                                    ? "bg-mint-500 border-mint-500 text-white"
                                    : "border-gray-300 hover:border-night-900",
                            ].join(" ")}
                        >
                            {t.completed && (
                                <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current">
                                    <path d="M9 16.2l-3.5-3.5a1 1 0 0 1 1.4-1.4L9 13.4l7.1-7.1a1 1 0 1 1 1.4 1.4L9 16.2z" />
                                </svg>
                            )}
                        </button>
                        <div className="flex-1 min-w-0">
                            <p
                                className={[
                                    "font-medium text-sm",
                                    t.completed ? "text-ink-400 line-through" : "text-ink-900",
                                ].join(" ")}
                            >
                                {t.title}
                            </p>
                            {t.description && (
                                <p className="text-xs text-ink-500 mt-0.5">{t.description}</p>
                            )}
                            <div className="flex flex-wrap gap-2 mt-1 text-xs">
                                {due && (
                                    <span
                                        className={[
                                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full",
                                            overdue
                                                ? "bg-red-50 text-red-700"
                                                : "bg-cream text-ink-500",
                                        ].join(" ")}
                                    >
                                        {overdue ? "⚠ Vencida " : "📅 "}
                                        {dateFmt.format(due)}
                                    </span>
                                )}
                                {showPatient && t.patientEmail && (
                                    <Link
                                        href={`/admin/pacientes/${encodeURIComponent(t.patientEmail)}`}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cream text-night-900 hover:bg-night-900/5"
                                    >
                                        👤 {t.patientEmail}
                                    </Link>
                                )}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => onDelete(t.id)}
                            disabled={pending}
                            className="text-xs text-ink-400 hover:text-red-600 px-2 py-1 rounded transition"
                            aria-label="Eliminar tarea"
                        >
                            ✕
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}
