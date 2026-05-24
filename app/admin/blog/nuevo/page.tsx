import Link from "next/link";
import BlogPostForm from "@/components/admin/BlogPostForm";

export default function NewBlogPostPage() {
    return (
        <div className="grid gap-6 max-w-4xl">
            <header>
                <Link href="/admin/blog" className="text-sm text-night-900 hover:underline">← Volver al listado</Link>
                <h1 className="headline text-base md:text-lg uppercase text-night-900 mt-2">Nuevo post</h1>
                <p className="text-ink-500 text-sm">
                    Escribe el artículo en Markdown. Puedes guardarlo como borrador y publicarlo más tarde.
                </p>
            </header>

            <BlogPostForm
                initial={{
                    slug: "",
                    title: "",
                    excerpt: "",
                    content: "",
                    coverImage: "",
                    isPublished: false,
                }}
            />
        </div>
    );
}
