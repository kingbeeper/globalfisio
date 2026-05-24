import Image from "next/image";
import { photos } from "@/lib/data";

const principles = [
    {
        num: "01",
        title: "Diagnóstico riguroso",
        text: "Primera valoración de 60 min. Test funcionales, análisis del gesto, plan personalizado.",
    },
    {
        num: "02",
        title: "Tratamiento de élite",
        text: "Terapia manual + ejercicio terapéutico + readaptación. Las técnicas que usan los profesionales, accesibles para ti.",
    },
    {
        num: "03",
        title: "Vuelta sin recaídas",
        text: "No tratamos síntomas, resolvemos causas. Te damos las herramientas para que no vuelvas a pasar por aquí.",
    },
];

export default function About() {
    return (
        <section id="about" className="py-24 md:py-32 bg-white">
            <div className="container-page">
                <div className="grid gap-14 md:grid-cols-[1fr_1.2fr] md:gap-20 items-start">
                    {/* Photo with accent block */}
                    <div className="reveal relative w-full max-w-md md:max-w-none mx-auto">
                        <div className="relative aspect-[4/5] overflow-hidden">
                            <Image
                                src={photos.about.src}
                                alt={photos.about.alt}
                                fill
                                sizes="(max-width: 768px) 90vw, 480px"
                                className="object-cover"
                            />
                        </div>
                        {/* Accent block — bottom right */}
                        <div className="absolute -bottom-6 -right-2 md:-right-6 bg-accent-500 text-night-900 p-5 md:p-6 max-w-[220px]">
                            <div className="stat-num text-4xl md:text-5xl">+5.000</div>
                            <div className="mt-1 text-xs uppercase tracking-wider font-bold">
                                pacientes que ya han vuelto a moverse con nosotros
                            </div>
                        </div>
                    </div>

                    <div className="reveal pt-6 md:pt-0">
                        <span className="eyebrow-sport">El método GlobalFisio</span>
                        <h2 className="headline text-4xl md:text-6xl uppercase text-night-900">
                            Un equipo. <br />
                            <span className="text-accent-600">Un método.</span> <br />
                            Resultados reales.
                        </h2>
                        <p className="mt-6 text-ink-500 text-[1.05rem] max-w-xl">
                            Somos fisioterapeutas colegiados con formación continua en deporte,
                            terapia manual y rehabilitación post-quirúrgica. No improvisamos: cada
                            tratamiento sigue un razonamiento clínico claro y se reevalúa cada
                            cuatro sesiones.
                        </p>

                        <ol className="mt-10 grid gap-6">
                            {principles.map(p => (
                                <li key={p.num} className="grid grid-cols-[auto_1fr] gap-5 border-t border-ink-900/10 pt-5">
                                    <span className="stat-num text-2xl md:text-3xl text-ink-400">{p.num}</span>
                                    <div>
                                        <h3 className="text-lg md:text-xl font-bold text-night-900">{p.title}</h3>
                                        <p className="mt-1 text-ink-500 text-[0.97rem]">{p.text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            </div>
        </section>
    );
}
