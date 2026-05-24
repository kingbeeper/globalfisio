import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
    title: "Blog · Consejos de fisioterapia y salud",
    description:
        "Artículos sobre lesiones, recuperación, ejercicios y hábitos saludables escritos por el equipo de GlobalFisio.",
    alternates: { canonical: "/blog" },
};

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Europe/Madrid",
});

export default async function BlogIndexPage() {
    const posts = await prisma.blogPost.findMany({
        where: { isPublished: true },
        orderBy: { publishedAt: "desc" },
        include: { author: { select: { name: true } } },
    });

    return (
        <main id="main">
            <section className="relative overflow-hidden bg-night-900 text-white pt-16 pb-20 md:pt-24 md:pb-28">
                <div
                    aria-hidden="true"
                    className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full blur-3xl opacity-25"
                    style={{ background: "radial-gradient(circle, #c4f54a, transparent 60%)" }}
                />
                <div className="container-page max-w-4xl relative">
                    <span className="eyebrow-sport">Blog</span>
                    <h1 className="headline text-4xl md:text-6xl uppercase">
                        Movimiento, <br />
                        <span className="text-accent-500">recuperación y salud.</span>
                    </h1>
                    <p className="mt-6 text-lg text-white/75 max-w-2xl">
                        Artículos escritos por nuestro equipo: lesiones comunes, ejercicios, hábitos saludables
                        y novedades de la clínica.
                    </p>
                </div>
            </section>

            <section className="py-16 md:py-24">
                <div className="container-page max-w-5xl">
                    {posts.length === 0 ? (
                        <div className="text-center py-16 text-ink-400">
                            <p>Estamos preparando los primeros artículos. ¡Vuelve pronto!</p>
                        </div>
                    ) : (
                        <ul className="grid gap-10 sm:grid-cols-2">
                            {posts.map(p => (
                                <li key={p.id} className="group">
                                    <Link href={`/blog/${p.slug}`} className="block">
                                        {p.coverImage ? (
                                            <div className="relative aspect-[16/10] overflow-hidden bg-cream mb-5">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={p.coverImage}
                                                    alt={p.title}
                                                    loading="lazy"
                                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            </div>
                                        ) : (
                                            <div className="aspect-[16/10] bg-night-900 mb-5 relative overflow-hidden">
                                                <div
                                                    aria-hidden="true"
                                                    className="absolute inset-0"
                                                    style={{ background: "radial-gradient(circle at 30% 30%, rgba(196,245,74,0.25), transparent 60%)" }}
                                                />
                                            </div>
                                        )}
                                        <p className="text-xs uppercase tracking-[0.18em] text-ink-400 mb-2">
                                            {p.publishedAt ? dateFmt.format(p.publishedAt) : ""}
                                            {p.author?.name && <> · {p.author.name}</>}
                                        </p>
                                        <h2 className="headline text-2xl md:text-3xl uppercase text-night-900 group-hover:text-accent-600 mb-3 transition-colors">
                                            {p.title}
                                        </h2>
                                        <p className="text-ink-500 leading-relaxed">{p.excerpt}</p>
                                        <span className="inline-flex items-center gap-2 mt-4 text-sm font-bold uppercase tracking-wider text-night-900 group-hover:text-accent-600">
                                            Leer artículo <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>
        </main>
    );
}
