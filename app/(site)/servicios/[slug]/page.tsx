import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServiceBySlug, services } from "@/lib/data";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

export function generateStaticParams() {
    return services.map(s => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const service = getServiceBySlug(slug);
    if (!service) return {};
    return {
        title: `${service.title} en Madrid`,
        description: service.description,
        alternates: { canonical: `/servicios/${service.slug}` },
        openGraph: {
            title: `${service.title} · ${SITE_NAME}`,
            description: service.description,
            url: `${SITE_URL}/servicios/${service.slug}`,
            type: "article",
        },
    };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const service = getServiceBySlug(slug);
    if (!service) notFound();

    const related = services.filter(s => s.slug !== service.slug).slice(0, 3);

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "MedicalProcedure",
        name: service.title,
        description: service.longDescription,
        url: `${SITE_URL}/servicios/${service.slug}`,
        procedureType: "https://schema.org/TherapeuticProcedure",
        availableService: {
            "@type": "MedicalBusiness",
            "@id": `${SITE_URL}/#clinic`,
            name: SITE_NAME,
        },
    };

    return (
        <main id="main">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* Hero */}
            <section className="relative overflow-hidden bg-night-900 text-white pt-16 pb-20 md:pt-24 md:pb-28">
                <div
                    aria-hidden="true"
                    className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full blur-3xl opacity-25"
                    style={{ background: "radial-gradient(circle, #c4f54a, transparent 60%)" }}
                />
                <div className="container-page max-w-4xl relative">
                    <nav aria-label="breadcrumb" className="text-xs uppercase tracking-wider text-white/50 mb-6">
                        <Link href="/" className="hover:text-accent-500 transition">Inicio</Link>
                        <span className="mx-2">/</span>
                        <Link href="/#services" className="hover:text-accent-500 transition">Servicios</Link>
                        <span className="mx-2">/</span>
                        <span className="text-white">{service.title}</span>
                    </nav>

                    <div className="flex items-start gap-5">
                        <span
                            aria-hidden="true"
                            className="hidden sm:inline-flex shrink-0 items-center justify-center w-16 h-16 bg-accent-500"
                        >
                            <svg viewBox="0 0 24 24" className="w-8 h-8 fill-night-900">
                                <path d={service.iconPath} />
                            </svg>
                        </span>
                        <div>
                            <span className="eyebrow-sport">Tratamiento especializado</span>
                            <h1 className="headline text-4xl md:text-6xl uppercase">
                                {service.title}
                            </h1>
                            <p className="mt-6 text-lg text-white/75 max-w-2xl leading-relaxed">
                                {service.longDescription}
                            </p>
                            <div className="mt-8 flex flex-col sm:flex-row gap-3">
                                <Link href="/#booking" className="btn btn-accent btn-lg w-full sm:w-auto">
                                    Pedir cita →
                                </Link>
                                <Link href="/#contact" className="btn btn-outline-light btn-lg w-full sm:w-auto">
                                    Preguntar antes
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Indicaciones + Beneficios */}
            <section className="py-20 md:py-24">
                <div className="container-page max-w-4xl grid gap-12 md:grid-cols-2">
                    <div>
                        <span className="eyebrow-sport">Para quién</span>
                        <h2 className="headline text-3xl md:text-4xl uppercase text-night-900 mb-5">
                            Cuándo está indicado
                        </h2>
                        <ul className="grid gap-3">
                            {service.indications.map(item => (
                                <li key={item} className="flex items-start gap-3 text-ink-700 border-b border-ink-900/10 pb-3">
                                    <svg viewBox="0 0 24 24" className="w-5 h-5 mt-0.5 shrink-0 fill-night-900" aria-hidden="true">
                                        <path d="M9 16.2l-3.5-3.5a1 1 0 0 1 1.4-1.4L9 13.4l7.1-7.1a1 1 0 1 1 1.4 1.4L9 16.2z" />
                                    </svg>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <span className="eyebrow-sport">Lo que consigues</span>
                        <h2 className="headline text-3xl md:text-4xl uppercase text-night-900 mb-5">
                            Resultados reales
                        </h2>
                        <ul className="grid gap-3">
                            {service.benefits.map(item => (
                                <li key={item} className="flex items-start gap-3 text-ink-700 border-b border-ink-900/10 pb-3">
                                    <span aria-hidden="true" className="inline-flex items-center justify-center w-5 h-5 mt-0.5 shrink-0 bg-accent-500">
                                        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-night-900">
                                            <path d="M9 16.2l-3.5-3.5a1 1 0 0 1 1.4-1.4L9 13.4l7.1-7.1a1 1 0 1 1 1.4 1.4L9 16.2z" />
                                        </svg>
                                    </span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="bg-cream py-20 md:py-24">
                <div className="container-page max-w-3xl">
                    <span className="eyebrow-sport">Preguntas frecuentes</span>
                    <h2 className="headline text-3xl md:text-5xl uppercase text-night-900 mb-8">
                        Lo que sueles preguntar.
                    </h2>
                    <div className="grid divide-y divide-ink-900/10 border-y border-ink-900/10">
                        {service.faqs.map(({ q, a }) => (
                            <details key={q} className="group py-5">
                                <summary className="cursor-pointer list-none flex items-center justify-between gap-3 font-bold text-night-900">
                                    {q}
                                    <span className="text-accent-600 transition-transform group-open:rotate-45 text-2xl leading-none font-light">+</span>
                                </summary>
                                <p className="mt-3 text-ink-500 leading-relaxed">{a}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* Related */}
            <section className="py-20 md:py-24">
                <div className="container-page">
                    <div className="mb-10">
                        <span className="eyebrow-sport">Otros tratamientos</span>
                        <h2 className="headline text-3xl md:text-5xl uppercase text-night-900">Sigue explorando.</h2>
                    </div>
                    <ul className="grid gap-px bg-ink-900/10 border border-ink-900/10 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                        {related.map(s => (
                            <li key={s.slug} className="bg-white">
                                <Link
                                    href={`/servicios/${s.slug}`}
                                    className="group block h-full p-7 transition hover:bg-night-900 hover:text-white"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="inline-flex items-center justify-center w-12 h-12 bg-cream group-hover:bg-accent-500 transition mb-4"
                                    >
                                        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-night-900">
                                            <path d={s.iconPath} />
                                        </svg>
                                    </span>
                                    <h3 className="headline text-xl uppercase text-night-900 group-hover:text-white mb-2">
                                        {s.title}
                                    </h3>
                                    <p className="text-sm text-ink-500 group-hover:text-white/70 line-clamp-2">{s.description}</p>
                                    <span className="inline-flex items-center gap-2 mt-4 text-sm font-bold uppercase tracking-wider text-night-900 group-hover:text-accent-500">
                                        Saber más <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 md:py-24 bg-night-900 text-white relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="absolute -bottom-40 -left-40 w-[480px] h-[480px] rounded-full blur-3xl opacity-25"
                    style={{ background: "radial-gradient(circle, #c4f54a, transparent 60%)" }}
                />
                <div className="container-page max-w-3xl text-center relative">
                    <span className="eyebrow-sport justify-center">Empezamos cuando quieras</span>
                    <h2 className="headline text-4xl md:text-6xl uppercase mb-6">
                        Reserva tu <span className="text-accent-500">primera sesión.</span>
                    </h2>
                    <p className="text-white/75 mb-8 max-w-xl mx-auto">
                        Una valoración de 60 minutos para entender el origen del dolor y diseñar un plan a tu medida.
                    </p>
                    <Link href="/#booking" className="btn btn-accent btn-lg">
                        Pedir cita ahora →
                    </Link>
                </div>
            </section>
        </main>
    );
}
