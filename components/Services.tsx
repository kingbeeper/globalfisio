import Link from "next/link";
import { services } from "@/lib/data";

export default function Services() {
    return (
        <section id="services" className="py-24 md:py-32 bg-cream">
            <div className="container-page">
                <div className="grid gap-6 md:grid-cols-[1fr_auto] items-end mb-12 reveal">
                    <div>
                        <span className="eyebrow-sport">Tratamientos</span>
                        <h2 className="headline text-4xl md:text-6xl uppercase text-night-900 max-w-3xl">
                            Lo que mejor sabemos hacer.
                        </h2>
                    </div>
                    <p className="text-ink-500 max-w-sm md:text-right">
                        Desde la lesión deportiva hasta el dolor crónico, te acompañamos en cada
                        fase de tu recuperación.
                    </p>
                </div>

                <ul className="grid gap-px bg-ink-900/10 border border-ink-900/10 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {services.map((s, i) => (
                        <li key={s.slug} className="reveal bg-white">
                            <Link
                                href={`/servicios/${s.slug}`}
                                className="group block h-full p-7 md:p-8 transition hover:bg-night-900 hover:text-white"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <span className="stat-num text-2xl text-ink-400 group-hover:text-accent-500">
                                        {String(i + 1).padStart(2, "0")}
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-cream group-hover:bg-accent-500 transition"
                                    >
                                        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-night-900">
                                            <path d={s.iconPath} />
                                        </svg>
                                    </span>
                                </div>
                                <h3 className="mt-8 headline text-2xl md:text-3xl uppercase text-night-900 group-hover:text-white">
                                    {s.title}
                                </h3>
                                <p className="mt-3 text-[0.97rem] text-ink-500 group-hover:text-white/70">
                                    {s.description}
                                </p>
                                <span className="inline-flex items-center gap-2 mt-6 text-sm font-bold uppercase tracking-wider text-night-900 group-hover:text-accent-500">
                                    Saber más
                                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
