const items = [
    "Fisioterapia deportiva",
    "Terapia manual",
    "Rehabilitación post-quirúrgica",
    "Punción seca",
    "Osteopatía",
    "Suelo pélvico",
    "Readaptación al esfuerzo",
];

export default function Marquee() {
    // We render the list twice so the loop is seamless when translated by -50%.
    const loop = [...items, ...items];
    return (
        <section aria-hidden="true" className="bg-accent-500 text-night-900 border-y border-night-900/10 overflow-hidden">
            <div className="flex w-max animate-marquee py-4 will-change-transform">
                {loop.map((item, i) => (
                    <span
                        key={i}
                        className="headline text-2xl md:text-3xl uppercase whitespace-nowrap px-8 flex items-center gap-8"
                    >
                        {item}
                        <span className="inline-block w-2 h-2 rounded-full bg-night-900" />
                    </span>
                ))}
            </div>
        </section>
    );
}
