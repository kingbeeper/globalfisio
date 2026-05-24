import Link from "next/link";
import { prisma } from "@/lib/prisma";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeZone: "Europe/Madrid",
});

export default async function AdminBlogPage() {
    const posts = await prisma.blogPost.findMany({
        orderBy: [{ isPublished: "desc" }, { updatedAt: "desc" }],
        include: { author: { select: { name: true } } },
    });

    return (
        <div className="grid gap-6">
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="headline text-base md:text-lg uppercase text-night-900">Blog</h1>
                    <p className="text-ink-500 text-sm">
                        {posts.length} post{posts.length !== 1 ? "s" : ""} en total
                    </p>
                </div>
                <Link href="/admin/blog/nuevo" className="btn btn-primary btn-sm">+ Nuevo post</Link>
            </header>

            {posts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-ink-400">
                    Aún no hay posts. ¡Escribe el primero!
                </div>
            ) : (
                <ul className="grid gap-3">
                    {posts.map(p => (
                        <li
                            key={p.id}
                            className="bg-white border border-gray-100 rounded-2xl p-4 md:p-5 flex flex-wrap gap-3 items-center"
                        >
                            <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Link
                                        href={`/admin/blog/${p.id}`}
                                        className="font-semibold text-ink-900 hover:text-accent-600 break-words"
                                    >
                                        {p.title}
                                    </Link>
                                    <StatusPill published={p.isPublished} />
                                </div>
                                <p className="text-xs text-ink-400 mt-0.5">
                                    /blog/{p.slug}
                                    {" · "}
                                    {p.isPublished && p.publishedAt
                                        ? `publicado ${dateFmt.format(p.publishedAt)}`
                                        : `borrador (modificado ${dateFmt.format(p.updatedAt)})`}
                                    {p.author?.name && <> · {p.author.name}</>}
                                </p>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                {p.isPublished && (
                                    <Link
                                        href={`/blog/${p.slug}`}
                                        target="_blank"
                                        className="text-xs text-night-900 hover:text-accent-600 px-3 py-1.5 rounded-full bg-cream"
                                    >
                                        Ver →
                                    </Link>
                                )}
                                <Link
                                    href={`/admin/blog/${p.id}`}
                                    className="text-xs text-ink-900 px-3 py-1.5 rounded-full border border-gray-200 hover:border-night-900"
                                >
                                    Editar
                                </Link>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function StatusPill({ published }: { published: boolean }) {
    if (published) {
        return (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-mint-600 bg-mint-50 px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 bg-mint-500 rounded-full" />
                Publicado
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
            Borrador
        </span>
    );
}
