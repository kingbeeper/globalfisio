import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { prisma } from "@/lib/prisma";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Europe/Madrid",
});

export async function generateMetadata({
    params,
}: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const post = await prisma.blogPost.findUnique({ where: { slug } });
    if (!post || !post.isPublished) return {};
    return {
        title: post.title,
        description: post.excerpt,
        alternates: { canonical: `/blog/${post.slug}` },
        openGraph: {
            title: post.title,
            description: post.excerpt,
            url: `${SITE_URL}/blog/${post.slug}`,
            type: "article",
            publishedTime: post.publishedAt?.toISOString(),
            modifiedTime: post.updatedAt.toISOString(),
            images: post.coverImage ? [{ url: post.coverImage }] : undefined,
        },
    };
}

export default async function BlogPostPage({
    params,
}: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const post = await prisma.blogPost.findUnique({
        where: { slug },
        include: { author: { select: { name: true } } },
    });
    if (!post || !post.isPublished) notFound();

    const related = await prisma.blogPost.findMany({
        where: { isPublished: true, NOT: { id: post.id } },
        orderBy: { publishedAt: "desc" },
        take: 3,
        select: { slug: true, title: true, excerpt: true, publishedAt: true },
    });

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: post.title,
        description: post.excerpt,
        image: post.coverImage ?? undefined,
        author: { "@type": "Organization", name: post.author?.name ?? SITE_NAME },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        datePublished: post.publishedAt?.toISOString(),
        dateModified: post.updatedAt.toISOString(),
        mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    };

    return (
        <main id="main">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <article>
                {/* Header */}
                <header className="container-page max-w-3xl pt-12 md:pt-20 pb-8">
                    <nav aria-label="breadcrumb" className="text-xs uppercase tracking-wider text-ink-400 mb-6">
                        <Link href="/" className="hover:text-accent-600 transition">Inicio</Link>
                        <span className="mx-2">/</span>
                        <Link href="/blog" className="hover:text-accent-600 transition">Blog</Link>
                    </nav>
                    <h1 className="headline text-4xl md:text-6xl uppercase text-night-900">
                        {post.title}
                    </h1>
                    <p className="mt-5 text-sm uppercase tracking-wider text-ink-400">
                        {post.publishedAt && (
                            <time dateTime={post.publishedAt.toISOString()}>
                                {dateFmt.format(post.publishedAt)}
                            </time>
                        )}
                        {post.author?.name && <> · por {post.author.name}</>}
                    </p>
                </header>

                {/* Cover */}
                {post.coverImage && (
                    <div className="container-page max-w-4xl mb-10">
                        <div className="relative aspect-[16/9] overflow-hidden bg-cream">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={post.coverImage}
                                alt={post.title}
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                        </div>
                    </div>
                )}

                {/* Content */}
                <div className="container-page max-w-3xl pb-16">
                    <div className="prose-fisio">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
                    </div>
                </div>
            </article>

            {/* Related */}
            {related.length > 0 && (
                <section className="bg-cream py-16 md:py-20">
                    <div className="container-page max-w-5xl">
                        <span className="eyebrow-sport">Sigue leyendo</span>
                        <h2 className="headline text-3xl md:text-4xl uppercase text-night-900 mb-8">
                            Más del blog.
                        </h2>
                        <ul className="grid gap-px bg-ink-900/10 border border-ink-900/10 sm:grid-cols-3">
                            {related.map(r => (
                                <li key={r.slug} className="bg-white">
                                    <Link
                                        href={`/blog/${r.slug}`}
                                        className="group block h-full p-6 transition hover:bg-night-900 hover:text-white"
                                    >
                                        {r.publishedAt && (
                                            <p className="text-xs uppercase tracking-[0.18em] text-ink-400 group-hover:text-accent-500 mb-2">
                                                {dateFmt.format(r.publishedAt)}
                                            </p>
                                        )}
                                        <h3 className="headline text-lg uppercase text-night-900 group-hover:text-white mb-2">{r.title}</h3>
                                        <p className="text-sm text-ink-500 group-hover:text-white/70 line-clamp-3">{r.excerpt}</p>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {/* CTA */}
            <section className="py-20 md:py-24 bg-night-900 text-white relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="absolute -bottom-40 -left-40 w-[480px] h-[480px] rounded-full blur-3xl opacity-25"
                    style={{ background: "radial-gradient(circle, #c4f54a, transparent 60%)" }}
                />
                <div className="container-page max-w-3xl text-center relative">
                    <span className="eyebrow-sport justify-center">Pasamos a la acción</span>
                    <h2 className="headline text-3xl md:text-5xl uppercase mb-6">
                        ¿Necesitas que <span className="text-accent-500">te valoremos?</span>
                    </h2>
                    <p className="text-white/75 mb-8 max-w-xl mx-auto">
                        Si lo que has leído te resuena, pide una primera sesión y lo trabajamos contigo.
                    </p>
                    <Link href="/#booking" className="btn btn-accent btn-lg">
                        Pedir cita →
                    </Link>
                </div>
            </section>
        </main>
    );
}
