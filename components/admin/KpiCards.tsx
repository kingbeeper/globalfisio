type Kpi = {
    label: string;
    value: number | string;
    hint?: string;
    accent: "brand" | "mint" | "amber" | "ink";
};

const accents: Record<Kpi["accent"], { dot: string; numColor: string }> = {
    brand: { dot: "bg-accent-500",  numColor: "text-night-900" },
    mint:  { dot: "bg-mint-500",    numColor: "text-night-900" },
    amber: { dot: "bg-amber-400",   numColor: "text-night-900" },
    ink:   { dot: "bg-night-900",   numColor: "text-night-900" },
};

export default function KpiCards({ items }: { items: Kpi[] }) {
    return (
        <ul className="grid gap-px bg-ink-900/10 border border-ink-900/10 grid-cols-2 lg:grid-cols-4">
            {items.map(k => {
                const a = accents[k.accent];
                return (
                    <li key={k.label} className="bg-white p-6 flex flex-col gap-3">
                        <div className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-ink-500">
                            <span className={`inline-block w-2 h-2 rounded-full ${a.dot}`} />
                            {k.label}
                        </div>
                        <p className={`stat-num text-2xl md:text-3xl ${a.numColor}`}>
                            {k.value}
                        </p>
                        {k.hint && <p className="text-xs text-ink-400 mt-auto">{k.hint}</p>}
                    </li>
                );
            })}
        </ul>
    );
}
