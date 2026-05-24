import { contactInfo, navLinks } from "@/lib/data";
import { LogoMark } from "./Icons";

const legalLinks = [
    { href: "/privacidad", label: "Política de privacidad" },
    { href: "/aviso-legal", label: "Aviso legal" },
    { href: "/cookies", label: "Política de cookies" },
];

export default function Footer() {
    const year = new Date().getFullYear();
    return (
        <footer className="bg-night-900 text-white/70 pt-20 relative overflow-hidden">
            {/* Big sport-style wordmark watermark */}
            <div
                aria-hidden="true"
                className="container-page pointer-events-none select-none mb-12"
            >
                <p className="headline text-[clamp(3rem,12vw,10rem)] uppercase leading-none text-white/[0.04]">
                    Vuelve a moverte.
                </p>
            </div>

            <div className="container-page grid gap-10 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] pb-12">
                <div>
                    <a href="#hero" className="inline-flex items-center gap-2.5 font-display font-bold text-xl text-white">
                        <LogoMark className="w-9 h-9" primary="#ffffff" accent="#c4f54a" />
                        <span>
                            Global<span className="text-accent-500 font-extrabold">Fisio</span>
                        </span>
                    </a>
                    <p className="mt-3 text-[0.92rem] text-white/55 max-w-[320px]">
                        Clínica de fisioterapia deportiva y rehabilitación en el barrio de Salamanca, Madrid. Volvemos a ponerte en movimiento.
                    </p>
                </div>

                <nav aria-label="Mapa del sitio">
                    <h4 className="text-white text-xs uppercase tracking-[0.18em] mb-4 font-bold">Mapa del sitio</h4>
                    <ul>
                        {navLinks.map(l => (
                            <li key={l.href} className="py-1">
                                <a href={l.href} className="text-white/70 text-[0.95rem] hover:text-accent-500 transition">
                                    {l.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <nav aria-label="Información legal">
                    <h4 className="text-white text-xs uppercase tracking-[0.18em] mb-4 font-bold">Información legal</h4>
                    <ul>
                        {legalLinks.map(l => (
                            <li key={l.href} className="py-1">
                                <a href={l.href} className="text-white/70 text-[0.95rem] hover:text-accent-500 transition">
                                    {l.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div>
                    <h4 className="text-white text-xs uppercase tracking-[0.18em] mb-4 font-bold">Contacto rápido</h4>
                    <ul>
                        <li className="py-1">
                            <a href={`tel:${contactInfo.phoneTel}`} className="text-white/70 text-[0.95rem] hover:text-accent-500 transition">
                                {contactInfo.phone}
                            </a>
                        </li>
                        <li className="py-1">
                            <a href={`mailto:${contactInfo.email}`} className="text-white/70 text-[0.95rem] hover:text-accent-500 transition">
                                {contactInfo.email}
                            </a>
                        </li>
                        <li className="py-1 text-[0.95rem] text-white/55">{contactInfo.address}</li>
                    </ul>
                </div>
            </div>

            <div className="container-page flex flex-wrap justify-between gap-3 py-5 border-t border-white/10 text-[0.8rem] text-white/40 uppercase tracking-wider">
                <small>© {year} GlobalFisio · Todos los derechos reservados.</small>
                <small>Hecho con cuidado en Madrid.</small>
            </div>
        </footer>
    );
}
