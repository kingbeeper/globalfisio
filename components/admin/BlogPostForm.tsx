"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
    createBlogPost,
    deleteBlogPost,
    toggleBlogPostPublished,
    updateBlogPost,
} from "@/lib/actions";
import { slugify } from "@/lib/validators";

const inputClass =
    "w-full text-sm px-4 py-2.5 border-[1.5px] border-gray-200 rounded-xl bg-white text-ink-900 transition focus:outline-none focus:border-night-900 focus:shadow-[0_0_0_4px_var(--color-accent-400)]";

export type BlogPostFormValues = {
    id?: string;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    coverImage: string;
    isPublished: boolean;
};

export default function BlogPostForm({ initial }: { initial: BlogPostFormValues }) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [savedMsg, setSavedMsg] = useState<string | null>(null);
    const [pending, start] = useTransition();
    const isEdit = !!initial.id;

    // Auto-slugify on title change when slug is empty (only on create)
    const [title, setTitle] = useState(initial.title);
    const [slug, setSlug] = useState(initial.slug);

    function onTitleChange(value: string) {
        setTitle(value);
        if (!isEdit && (!slug || slug === slugify(title))) {
            setSlug(slugify(value));
        }
    }

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setSavedMsg(null);
        const data = new FormData(e.currentTarget);

        start(async () => {
            const result = isEdit
                ? await updateBlogPost(initial.id!, data)
                : await createBlogPost(data);

            if (result && "ok" in result && !result.ok) {
                setError(result.error ?? "No se pudo guardar.");
            } else if (isEdit) {
                setSavedMsg("Cambios guardados.");
                router.refresh();
            }
        });
    }

    function handleTogglePublished() {
        if (!initial.id) return;
        start(async () => {
            const res = await toggleBlogPostPublished(initial.id!);
            if (res && !res.ok) setError(res.error ?? "No se pudo cambiar el estado.");
            else router.refresh();
        });
    }

    function handleDelete() {
        if (!initial.id) return;
        if (!confirm("¿Eliminar este post? Esta acción no se puede deshacer.")) return;
        start(async () => {
            await deleteBlogPost(initial.id!);
        });
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="grid gap-5 bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-[0_2px_8px_rgba(31,45,61,0.04)]"
        >
            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">Título</span>
                <input
                    name="title"
                    required
                    value={title}
                    onChange={e => onTitleChange(e.target.value)}
                    placeholder="Cómo prevenir el dolor cervical trabajando frente al ordenador"
                    className={inputClass}
                />
            </label>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    Slug (URL del post)
                </span>
                <div className="flex items-center gap-2">
                    <span className="text-sm text-ink-400 whitespace-nowrap">/blog/</span>
                    <input
                        name="slug"
                        required
                        value={slug}
                        onChange={e => setSlug(e.target.value)}
                        placeholder="dolor-cervical-ordenador"
                        pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
                        className={inputClass}
                    />
                </div>
                <p className="mt-1 text-xs text-ink-400">
                    Solo letras minúsculas, números y guiones. No se puede cambiar después de publicar sin
                    romper enlaces.
                </p>
            </label>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    Resumen (excerpt)
                </span>
                <textarea
                    name="excerpt"
                    required
                    rows={2}
                    defaultValue={initial.excerpt}
                    maxLength={300}
                    placeholder="Una o dos frases que se muestran en la lista del blog y en redes sociales."
                    className={`${inputClass} resize-y min-h-[60px]`}
                />
                <p className="mt-1 text-xs text-ink-400">Máximo 300 caracteres.</p>
            </label>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    Imagen de portada{" "}
                    <span className="font-normal text-ink-400">(opcional)</span>
                </span>
                <input
                    type="url"
                    name="coverImage"
                    defaultValue={initial.coverImage}
                    placeholder="https://images.unsplash.com/..."
                    className={inputClass}
                />
                <p className="mt-1 text-xs text-ink-400">
                    Pega una URL pública. Para empezar puedes usar fotos de Unsplash.
                </p>
            </label>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    Contenido (Markdown)
                </span>
                <textarea
                    name="content"
                    required
                    rows={18}
                    defaultValue={initial.content}
                    placeholder="# Encabezado&#10;&#10;Escribe en **Markdown**. Soporta listas, enlaces, citas, tablas, código…"
                    className={`${inputClass} resize-y min-h-[400px] font-mono text-[13px]`}
                />
                <p className="mt-1 text-xs text-ink-400">
                    Sintaxis Markdown estándar + GFM (tablas, listas de tareas).
                </p>
            </label>

            <label className="flex items-center gap-2.5 text-sm text-ink-700">
                <input
                    type="checkbox"
                    name="isPublished"
                    defaultChecked={initial.isPublished}
                    className="accent-[color:var(--color-night-900)]"
                />
                Publicar (visible en /blog)
            </label>

            <div className="flex flex-wrap gap-3 items-center pt-2">
                <button
                    type="submit"
                    disabled={pending}
                    className="btn btn-primary btn-lg disabled:opacity-60"
                >
                    {pending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear post"}
                </button>
                {isEdit && (
                    <>
                        <button
                            type="button"
                            onClick={handleTogglePublished}
                            disabled={pending}
                            className="btn btn-ghost"
                        >
                            {initial.isPublished ? "Despublicar" : "Publicar ahora"}
                        </button>
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={pending}
                            className="btn btn-ghost text-red-600 border-red-100 hover:bg-red-50 hover:border-red-200 hover:text-red-700"
                        >
                            Eliminar
                        </button>
                    </>
                )}
                {savedMsg && <span className="text-sm text-mint-600">{savedMsg}</span>}
                {error && <span className="text-sm text-red-600">{error}</span>}
            </div>
        </form>
    );
}
