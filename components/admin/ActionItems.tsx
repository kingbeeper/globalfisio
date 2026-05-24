import Link from "next/link";

export type ActionItem = {
    id: string;
    label: string;
    sub: string;
    href: string;
    accent: "pending" | "waitlist" | "info";
};

const accentClasses: Record<ActionItem["accent"], { dot: string; chip: string }> = {
    pending:  { dot: "bg-amber-500",  chip: "text-amber-700" },
    waitlist: { dot: "bg-accent-500", chip: "text-night-900" },
    info:     { dot: "bg-night-900",  chip: "text-night-900" },
};

const ACCENT_LABEL: Record<ActionItem["accent"], string> = {
    pending: "Confirmar",
    waitlist: "Lista de espera",
    info: "Revisar",
};

export default function ActionItems({ items }: { items: ActionItem[] }) {
    if (items.length === 0) {
        return (
            <div className="text-center text-sm text-ink-500 py-6">
                Todo en orden. Sin acciones pendientes.
            </div>
        );
    }
    return (
        <ul className="divide-y divide-ink-900/10">
            {items.map(it => {
                const a = accentClasses[it.accent];
                return (
                    <li key={it.id} className="py-3">
                        <Link href={it.href} className="flex items-start gap-3 group">
                            <span className={`inline-block w-2 h-2 rounded-full mt-2 shrink-0 ${a.dot}`} />
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-3 flex-wrap">
                                    <span className="font-semibold text-ink-900 group-hover:text-accent-600 transition">
                                        {it.label}
                                    </span>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${a.chip}`}>
                                        {ACCENT_LABEL[it.accent]}
                                    </span>
                                </div>
                                <p className="text-xs text-ink-500 mt-0.5">{it.sub}</p>
                            </div>
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
