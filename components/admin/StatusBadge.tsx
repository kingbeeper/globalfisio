import type { AppointmentStatusValue } from "@/lib/validators";

const styles: Record<AppointmentStatusValue, { label: string; bg: string; text: string; dot: string }> = {
    PENDING:   { label: "Pendiente",  bg: "bg-amber-50",     text: "text-amber-700",  dot: "bg-amber-500" },
    CONFIRMED: { label: "Confirmada", bg: "bg-accent-400/30", text: "text-night-900",  dot: "bg-accent-600" },
    CANCELLED: { label: "Cancelada",  bg: "bg-red-50",       text: "text-red-700",    dot: "bg-red-500" },
    COMPLETED: { label: "Completada", bg: "bg-night-900",    text: "text-accent-500", dot: "bg-accent-500" },
};

export default function StatusBadge({ status, size = "md" }: { status: AppointmentStatusValue; size?: "sm" | "md" }) {
    const s = styles[status];
    return (
        <span
            className={[
                "inline-flex items-center gap-2 font-bold uppercase tracking-wider",
                s.bg,
                s.text,
                size === "sm" ? "px-2 py-1 text-[10px]" : "px-2.5 py-1 text-[11px]",
            ].join(" ")}
        >
            <span className={`inline-block w-1.5 h-1.5 rounded-full ${s.dot}`} />
            {s.label}
        </span>
    );
}
