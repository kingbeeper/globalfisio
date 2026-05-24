import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import BlogPostForm from "@/components/admin/BlogPostForm";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
});

export default async function EditBlogPostPage({
    params,
}: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const post = await prisma.blogPost.findUnique({ where: { id } });
    if (!post) notFound();

    return (
        <div className="grid gap-6 max-w-4xl">
            <header>
                <Link href="/admin/blog" className="text-sm text-night-900 hover:underline">← Volver al listado</Link>
                <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="headline text-base md:text-lg uppercase text-night-900">{post.title}</h1>
                        <p className="text-ink-500 text-sm">
                            {post.isPublished && post.publishedAt
                                ? `Publicado el ${dateFmt.format(post.publishedAt)}`
                                : "Borrador no publicado"}
                            {" · Modificado "}
                            {dateFmt.format(post.updatedAt)}
                        </p>
                    </div>
                    {post.isPublished && (
                        <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            className="btn btn-ghost btn-sm"
                        >
                            Ver en el sitio →
                        </Link>
                    )}
                </div>
            </header>

            <BlogPostForm
                initial={{
                    id: post.id,
                    slug: post.slug,
                    title: post.title,
                    excerpt: post.excerpt,
                    content: post.content,
                    coverImage: post.coverImage ?? "",
                    isPublished: post.isPublished,
                }}
            />
        </div>
    );
}
