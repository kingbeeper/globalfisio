"use client";

import {
    DndContext,
    PointerSensor,
    useDraggable,
    useDroppable,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useTransition } from "react";
import { rescheduleAppointment } from "@/lib/actions";
import type { AppointmentStatusValue } from "@/lib/validators";

const HOUR_START = 9;
const HOUR_END = 21; // exclusive
const SLOT_MIN = 30;
const SLOT_PX = 30; // height per 30 min slot
const SLOTS_PER_HOUR = 60 / SLOT_MIN;
const TOTAL_SLOTS = (HOUR_END - HOUR_START) * SLOTS_PER_HOUR;
const APPT_DURATION_MIN = 60;

export type CalendarAppointment = {
    id: string;
    name: string;
    service: string;
    preferredDate: string; // ISO
    status: AppointmentStatusValue;
    therapist?: { id: string; name: string; color: string } | null;
};

export type CalendarTherapist = { id: string; name: string; color: string };

type Props = {
    weekStart: string;       // ISO of Monday 00:00 (local)
    weekStartDisplay: string;
    weekEndDisplay: string;
    prevWeekHref: string;
    nextWeekHref: string;
    todayHref: string;
    appointments: CalendarAppointment[];
    therapists: CalendarTherapist[];
    selectedTherapistId?: string;
};

const DAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function addDays(d: Date, n: number) {
    const copy = new Date(d);
    copy.setDate(copy.getDate() + n);
    return copy;
}

function isSameDay(a: Date, b: Date) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

function fmtHour(h: number) {
    return `${String(h).padStart(2, "0")}:00`;
}

const dayLongFmt = new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Europe/Madrid",
});

export default function CalendarWeek(props: Props) {
    const router = useRouter();
    const [, start] = useTransition();
    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

    const weekStart = useMemo(() => new Date(props.weekStart), [props.weekStart]);
    const days = useMemo(
        () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
        [weekStart]
    );

    const today = new Date();

    // Group appointments by day index for positioning
    const apptsByDay = useMemo(() => {
        const map: CalendarAppointment[][] = days.map(() => []);
        for (const a of props.appointments) {
            const d = new Date(a.preferredDate);
            const idx = days.findIndex(day => isSameDay(day, d));
            if (idx >= 0) map[idx].push(a);
        }
        return map;
    }, [props.appointments, days]);

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        if (!over) return;
        // Slot id format: "slot-{dayIdx}-{hour}-{minute}"
        const m = /^slot-(\d+)-(\d+)-(\d+)$/.exec(String(over.id));
        if (!m) return;
        const [, dayIdxStr, hourStr, minStr] = m;
        const dayIdx = Number(dayIdxStr);
        const hour = Number(hourStr);
        const minute = Number(minStr);
        const newDate = new Date(days[dayIdx]);
        newDate.setHours(hour, minute, 0, 0);

        // Optimistic refresh (server action will revalidate)
        start(async () => {
            await rescheduleAppointment(String(active.id), newDate.toISOString());
            router.refresh();
        });
    }

    return (
        <div className="grid gap-4">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-3 justify-between">
                <div className="flex items-center gap-2">
                    <Link href={props.prevWeekHref} className="btn btn-ghost btn-sm" aria-label="Semana anterior">
                        ←
                    </Link>
                    <Link href={props.todayHref} className="btn btn-ghost btn-sm">
                        Hoy
                    </Link>
                    <Link href={props.nextWeekHref} className="btn btn-ghost btn-sm" aria-label="Semana siguiente">
                        →
                    </Link>
                    <span className="ml-2 text-sm text-ink-500">
                        {props.weekStartDisplay} – {props.weekEndDisplay}
                    </span>
                </div>

                {props.therapists.length > 0 && (
                    <form className="flex items-center gap-2">
                        <select
                            name="therapist"
                            defaultValue={props.selectedTherapistId ?? "ALL"}
                            onChange={e => {
                                const params = new URLSearchParams(window.location.search);
                                if (!e.target.value || e.target.value === "ALL") params.delete("therapist");
                                else params.set("therapist", e.target.value);
                                router.push(`/admin/calendario?${params.toString()}`);
                            }}
                            className="text-sm px-3 py-2 border-[1.5px] border-gray-200 rounded-xl bg-white focus:outline-none focus:border-night-900"
                        >
                            <option value="ALL">Todos los fisios</option>
                            <option value="UNASSIGNED">Sin asignar</option>
                            {props.therapists.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </form>
                )}
            </div>

            {/* Calendar */}
            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                    {/* Horizontal scroll on small screens */}
                    <div className="overflow-x-auto">
                        <div className="min-w-[820px]">
                            {/* Day headers */}
                            <div className="grid grid-cols-[56px_repeat(7,1fr)] border-b border-gray-100">
                                <div className="h-12" />
                                {days.map((d, i) => {
                                    const isToday = isSameDay(d, today);
                                    return (
                                        <div
                                            key={i}
                                            className={[
                                                "h-12 flex flex-col items-center justify-center text-xs font-semibold border-l border-gray-100",
                                                isToday ? "bg-cream text-night-900" : "text-ink-500",
                                            ].join(" ")}
                                        >
                                            <span>{DAY_LABELS[i]}</span>
                                            <span className={isToday ? "text-ink-900" : "text-ink-700"}>
                                                {dayLongFmt.format(d)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Grid: time labels + day columns */}
                            <div
                                className="relative grid grid-cols-[56px_repeat(7,1fr)]"
                                style={{ height: TOTAL_SLOTS * SLOT_PX }}
                            >
                                {/* Time labels column */}
                                <div className="relative border-r border-gray-100">
                                    {Array.from({ length: HOUR_END - HOUR_START }, (_, i) => (
                                        <div
                                            key={i}
                                            className="absolute left-0 right-0 text-[11px] text-ink-400 -translate-y-2 text-right pr-2"
                                            style={{ top: i * 60 }}
                                        >
                                            {fmtHour(HOUR_START + i)}
                                        </div>
                                    ))}
                                </div>

                                {/* Day columns */}
                                {days.map((d, dayIdx) => (
                                    <DayColumn
                                        key={dayIdx}
                                        dayIdx={dayIdx}
                                        appointments={apptsByDay[dayIdx]}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-xs text-ink-400">
                    Arrastra una cita a otra hora o día para reprogramarla. Las citas son de {APPT_DURATION_MIN} minutos.
                </p>
            </DndContext>
        </div>
    );
}

function DayColumn({ dayIdx, appointments }: { dayIdx: number; appointments: CalendarAppointment[] }) {
    return (
        <div className="relative border-l border-gray-100">
            {/* Render drop slots */}
            {Array.from({ length: TOTAL_SLOTS }, (_, slotIdx) => {
                const hour = HOUR_START + Math.floor(slotIdx / SLOTS_PER_HOUR);
                const minute = (slotIdx % SLOTS_PER_HOUR) * SLOT_MIN;
                const isHourLine = minute === 0;
                return (
                    <Slot
                        key={slotIdx}
                        dayIdx={dayIdx}
                        hour={hour}
                        minute={minute}
                        isHourLine={isHourLine}
                    />
                );
            })}
            {/* Appointments layered on top */}
            {appointments.map(a => (
                <DraggableAppointment key={a.id} appointment={a} />
            ))}
        </div>
    );
}

function Slot({
    dayIdx,
    hour,
    minute,
    isHourLine,
}: { dayIdx: number; hour: number; minute: number; isHourLine: boolean }) {
    const id = `slot-${dayIdx}-${hour}-${minute}`;
    const { isOver, setNodeRef } = useDroppable({ id });
    const top = ((hour - HOUR_START) * SLOTS_PER_HOUR + minute / SLOT_MIN) * SLOT_PX;
    return (
        <div
            ref={setNodeRef}
            className={[
                "absolute left-0 right-0 border-gray-100",
                isHourLine ? "border-t" : "border-t border-dashed border-gray-100/60",
                isOver ? "bg-cream" : "",
            ].join(" ")}
            style={{ top, height: SLOT_PX }}
        />
    );
}

function DraggableAppointment({ appointment }: { appointment: CalendarAppointment }) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: appointment.id,
    });

    const date = new Date(appointment.preferredDate);
    const minutesFromStart = (date.getHours() - HOUR_START) * 60 + date.getMinutes();
    const top = (minutesFromStart / SLOT_MIN) * SLOT_PX;
    const height = (APPT_DURATION_MIN / SLOT_MIN) * SLOT_PX;

    const color = appointment.therapist?.color ?? "#4A90C2";
    const timeLabel = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
    const isCancelled = appointment.status === "CANCELLED";

    const style: React.CSSProperties = {
        top,
        height,
        background: `${color}1A`,        // 10% alpha
        borderLeftColor: color,
        zIndex: isDragging ? 30 : 5,
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        opacity: isCancelled ? 0.55 : 1,
        textDecoration: isCancelled ? "line-through" : undefined,
    };

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
            className={[
                "absolute left-1 right-1 rounded-lg border-l-4 px-2 py-1 cursor-grab active:cursor-grabbing select-none overflow-hidden",
                isDragging ? "shadow-[0_8px_24px_rgba(31,45,61,0.18)] ring-2 ring-accent-500" : "",
            ].join(" ")}
        >
            <p className="text-[11px] font-semibold text-ink-900 leading-tight truncate">
                {timeLabel} · {appointment.name}
            </p>
            <p className="text-[10px] text-ink-500 leading-tight truncate">{appointment.service}</p>
            {appointment.therapist && (
                <p className="text-[10px] text-ink-400 leading-tight truncate">
                    {appointment.therapist.name}
                </p>
            )}
            <Link
                href={`/admin/citas/${appointment.id}`}
                onClick={e => e.stopPropagation()}
                onPointerDown={e => e.stopPropagation()}
                className="absolute top-0.5 right-1 text-[10px] text-night-900 hover:text-accent-600 font-semibold pointer-events-auto"
            >
                ↗
            </Link>
        </div>
    );
}
