import { contactInfo } from "@/lib/data";
import {
    ClockIcon,
    FacebookIcon,
    InstagramIcon,
    LinkedInIcon,
    MailIcon,
    MapPinIcon,
    PhoneIcon,
    WhatsAppIcon,
} from "./Icons";

export default function Contact() {
    const c = contactInfo;
    return (
        <section id="contact" className="py-20 md:py-28">
            <div className="container-page grid gap-12 md:grid-cols-[1fr_1.1fr] items-stretch">
                <div className="reveal">
                    <span className="eyebrow-sport">Visítanos</span>
                    <h2 className="headline text-4xl md:text-5xl uppercase text-night-900">
                        En el corazón <br />
                        <span className="text-accent-600">de Salamanca.</span>
                    </h2>
                    <p className="mt-6 text-ink-500">
                        Estamos a 3 minutos andando de la estación de metro Goya. Atendemos también por WhatsApp.
                    </p>

                    <ul className="grid gap-4 my-6">
                        <li className="flex gap-3 items-start">
                            <MapPinIcon className="w-[22px] h-[22px] mt-0.5 shrink-0 fill-night-900" />
                            <div>
                                <strong className="block text-sm text-ink-900 mb-0.5">Dirección</strong>
                                <a href={c.addressUrl} target="_blank" rel="noopener noreferrer" className="text-ink-500 hover:text-brand-500">
                                    {c.address}
                                </a>
                            </div>
                        </li>
                        <li className="flex gap-3 items-start">
                            <PhoneIcon className="w-[22px] h-[22px] mt-0.5 shrink-0 fill-night-900" />
                            <div>
                                <strong className="block text-sm text-ink-900 mb-0.5">Teléfono</strong>
                                <a href={`tel:${c.phoneTel}`} className="text-ink-500 hover:text-brand-500">{c.phone}</a>
                            </div>
                        </li>
                        <li className="flex gap-3 items-start">
                            <MailIcon className="w-[22px] h-[22px] mt-0.5 shrink-0 fill-night-900" />
                            <div>
                                <strong className="block text-sm text-ink-900 mb-0.5">Email</strong>
                                <a href={`mailto:${c.email}`} className="text-ink-500 hover:text-brand-500">{c.email}</a>
                            </div>
                        </li>
                        <li className="flex gap-3 items-start">
                            <ClockIcon className="w-[22px] h-[22px] mt-0.5 shrink-0 fill-night-900" />
                            <div>
                                <strong className="block text-sm text-ink-900 mb-0.5">Horarios</strong>
                                {c.hours.map(h => (
                                    <span key={h} className="block text-ink-500">{h}</span>
                                ))}
                            </div>
                        </li>
                    </ul>

                    <div>
                        <strong className="block text-sm font-bold mb-3">Síguenos</strong>
                        <div className="flex gap-3">
                            <SocialLink href={c.social.instagram} label="Instagram"><InstagramIcon className="w-5 h-5" /></SocialLink>
                            <SocialLink href={c.social.facebook} label="Facebook"><FacebookIcon className="w-5 h-5" /></SocialLink>
                            <SocialLink href={c.social.whatsapp} label="WhatsApp"><WhatsAppIcon className="w-5 h-5" /></SocialLink>
                            <SocialLink href={c.social.linkedin} label="LinkedIn"><LinkedInIcon className="w-5 h-5" /></SocialLink>
                        </div>
                    </div>
                </div>

                <div className="reveal rounded-3xl overflow-hidden shadow-[0_8px_24px_rgba(31,45,61,0.08)] min-h-[380px]">
                    <iframe
                        title="Mapa de ubicación de GlobalFisio en el barrio de Salamanca, Madrid"
                        src={c.mapEmbed}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="w-full h-full min-h-[380px] border-0"
                    />
                </div>
            </div>
        </section>
    );
}

function SocialLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-full bg-cream transition hover:-translate-y-0.5 hover:bg-night-900 [&_svg]:fill-night-900 hover:[&_svg]:fill-accent-500"
        >
            {children}
        </a>
    );
}
