import Image from "next/image";
import { photos } from "@/lib/data";

const stats = [
    { num: "+15", label: "años cuidando deportistas" },
    { num: "2.3k", label: "pacientes tratados" },
    { num: "4.9", label: "Google · 200+ reseñas" },
];

export default function Hero() {
    return (
        <section id="hero" className="relative bg-night-900 text-white overflow-hidden">
            {/* Background photo */}
            <div className="absolute inset-0">
                <Image
                    src={photos.hero.src}
                    alt={photos.hero.alt}
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover opacity-50 md:opacity-65 md:[object-position:60%_50%]"
                />
                {/* Vertical dark gradient — keeps left text legible on any image */}
                <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                        background:
                            "linear-gradient(90deg, rgba(10,22,40,0.95) 0%, rgba(10,22,40,0.78) 40%, rgba(10,22,40,0.25) 100%)",
                    }}
                />
                {/* Accent grain — subtle texture */}
                <div
                    aria-hidden="true"
                    className="absolute inset-0 mix-blend-overlay opacity-[0.06]"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)",
                        backgroundSize: "3px 3px",
                    }}
                />
            </div>

            <div className="container-page relative z-10 pt-20 pb-20 md:pt-32 md:pb-28">
                <span className="eyebrow-sport text-accent-500">
                    Fisioterapia · Madrid · Salamanca
                </span>

                <h1 className="headline text-[clamp(3rem,9vw,7.5rem)] uppercase max-w-[14ch]">
                    Vuelve a <br />
                    <span className="text-accent-500">moverte</span>. <br />
                    Sin dolor. <br />
                    Sin límites.
                </h1>

                <p className="mt-6 max-w-xl text-[1.05rem] md:text-lg text-white/75 leading-relaxed">
                    Fisioterapia deportiva, terapia manual y rehabilitación
                    en el corazón del barrio de Salamanca. Mismo objetivo:{" "}
                    <strong className="text-white">devolverte a tu deporte mejor de lo que estabas</strong>.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                    <a href="#booking" className="btn btn-accent btn-lg">
                        Pedir cita
                        <span aria-hidden="true">→</span>
                    </a>
                    <a href="#services" className="btn btn-outline-light btn-lg">
                        Ver servicios
                    </a>
                </div>

                {/* Stats row */}
                <ul className="mt-12 md:mt-16 grid grid-cols-3 gap-4 md:gap-10 max-w-2xl border-t border-white/15 pt-8">
                    {stats.map(s => (
                        <li key={s.label}>
                            <div className="stat-num text-3xl md:text-5xl text-white">{s.num}</div>
                            <div className="mt-2 text-xs md:text-sm text-white/60 uppercase tracking-wider leading-tight">
                                {s.label}
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Scroll cue */}
            <div className="absolute bottom-6 right-6 z-10 hidden md:flex items-center gap-2 text-white/50 text-xs uppercase tracking-[0.2em]">
                <span>scroll</span>
                <span className="block w-px h-10 bg-white/30 animate-pulse" />
            </div>
        </section>
    );
}
