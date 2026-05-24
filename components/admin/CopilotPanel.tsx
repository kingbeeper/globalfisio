"use client";

import { useState, useTransition } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Action = (formData: FormData) => Promise<{ ok: true; text: string } | { ok: false; error: string }>;

export default function CopilotPanel({
    title,
    description,
    cta,
    action,
    hiddenFields,
    accent = "brand",
}: {
    title: string;
    description: string;
    cta: string;
    action: Action;
    hiddenFields: Record<string, string>;
    accent?: "brand" | "mint";
}) {
    const [result, setResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [pending, start] = useTransition();

    function run() {
        setError(null);
        setCopied(false);
        const data = new FormData();
        for (const [k, v] of Object.entries(hiddenFields)) data.append(k, v);
        start(async () => {
            const res = await action(data);
            if (res.ok) {
                setResult(res.text);
            } else {
                setError(res.error);
                setResult(null);
            }
        });
    }

    async function copy() {
        if (!result) return;
        try {
            await navigator.clipboard.writeText(result);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            // best effort
        }
    }

    const accentClasses =
        accent === "mint"
            ? "border-mint-100 bg-mint-50/40"
            : "border-ink-900/10 bg-cream";

    return (
        <section className={`rounded-2xl border p-5 ${accentClasses}`}>
            <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                    <h3 className="font-display font-bold text-base text-ink-900 flex items-center gap-2">
                        <SparkleIcon className="w-4 h-4 fill-night-900" />
                        {title}
                    </h3>
                    <p className="text-xs text-ink-500 mt-1">{description}</p>
                </div>
                <button
                    type="button"
                    onClick={run}
                    disabled={pending}
                    className="btn btn-primary btn-sm disabled:opacity-60"
                >
                    {pending ? "Pensando…" : result ? "Regenerar" : cta}
                </button>
            </div>

            {error && (
                <p className="mt-3 text-sm text-red-600">{error}</p>
            )}

            {result && (
                <div className="mt-4">
                    <div className="bg-white rounded-xl border border-gray-100 p-4 text-sm text-ink-900 prose prose-sm max-w-none prose-p:my-2 prose-headings:my-3 prose-headings:font-display">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{result}</ReactMarkdown>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                        <button
                            type="button"
                            onClick={copy}
                            className="text-xs font-medium text-night-900 hover:text-accent-600"
                        >
                            {copied ? "Copiado ✓" : "Copiar al portapapeles"}
                        </button>
                        <span className="text-xs text-ink-400">Sugerencia generada por IA. Revisa antes de usar.</span>
                    </div>
                </div>
            )}
        </section>
    );
}

function SparkleIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M12 2 13.8 8.2 20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Zm6 12 .9 3.1L22 18l-3.1.9L18 22l-.9-3.1L14 18l3.1-.9L18 14Z" />
        </svg>
    );
}
