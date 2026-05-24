import { testimonials } from "@/lib/data";

const lead = testimonials[0];
const rest = testimonials.slice(1);

export default function Testimonials() {
    return (
        <section id="testimonials" className="py-24 md:py-32 bg-night-900 text-white relative overflow-hidden">
            {/* Subtle accent halo */}
            <div
                aria-hidden="true"
                className="absolute -top-40 -left-40 w-[480px] h-[480px] rounded-full blur-3xl opacity-20"
                style={{ background: "radial-gradient(circle, #c4f54a, transparent 60%)" }}
            />

            <div className="container-page relative">
                <div className="grid gap-6 md:grid-cols-[1fr_auto] items-end mb-12 reveal">
                    <div>
                        <span className="eyebrow-sport">Opiniones reales</span>
                        <h2 className="headline text-4xl md:text-6xl uppercase">
                            Quienes han vuelto a moverse.
                        </h2>
                    </div>
                    <div className="flex items-center gap-3 text-white/80 text-sm">
                        <span className="text-accent-500 text-xl tracking-[0.2em]">★★★★★</span>
                        <span><strong className="text-white">4.9</strong> · 200+ reseñas en Google</span>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                    {/* Lead quote */}
                    <article className="reveal bg-white text-ink-900 p-8 md:p-10 relative">
                        <span className="absolute top-6 right-6 text-accent-500 text-7xl leading-none font-serif" aria-hidden="true">”</span>
                        <p className="text-2xl md:text-3xl leading-snug font-display font-bold pr-12">
                            “{lead.quote}”
                        </p>
                        <footer className="flex items-center gap-3 mt-8 pt-6 border-t border-ink-900/10">
                            <span
                                className="inline-flex items-center justify-center w-12 h-12 rounded-full text-night-900 font-bold text-sm"
                                style={{ background: lead.color }}
                                aria-hidden="true"
                            >
                                {lead.initials}
                            </span>
                            <div>
                                <strong className="block text-ink-900">{lead.name}</strong>
                                <span className="text-sm text-ink-500">{lead.role}</span>
                            </div>
                        </footer>
                    </article>

                    {/* Secondary stack */}
                    <ul className="grid gap-6 content-start">
                        {rest.map(t => (
                            <li key={t.name} className="reveal bg-night-800 border border-white/10 p-6">
                                <div className="text-accent-500 text-sm tracking-[0.2em]" aria-label="5 sobre 5 estrellas">★★★★★</div>
                                <blockquote className="mt-3 text-white/90 text-[0.97rem] leading-relaxed">
                                    “{t.quote}”
                                </blockquote>
                                <footer className="flex items-center gap-3 mt-5 pt-4 border-t border-white/10">
                                    <span
                                        className="inline-flex items-center justify-center w-10 h-10 rounded-full text-night-900 font-bold text-xs"
                                        style={{ background: t.color }}
                                        aria-hidden="true"
                                    >
                                        {t.initials}
                                    </span>
                                    <div>
                                        <strong className="block text-white text-sm">{t.name}</strong>
                                        <span className="text-xs text-white/50">{t.role}</span>
                                    </div>
                                </footer>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
