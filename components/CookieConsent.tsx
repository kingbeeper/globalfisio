"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "globalfisio_cookie_consent_v1";

type Choice = "all" | "essential" | null;

export default function CookieConsent() {
    const [choice, setChoice] = useState<Choice>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored === "all" || stored === "essential") {
                setChoice(stored);
            }
        } catch {
            /* localStorage blocked — show banner anyway */
        }
    }, []);

    function save(value: Exclude<Choice, null>) {
        try {
            localStorage.setItem(STORAGE_KEY, value);
        } catch {
            /* ignore */
        }
        setChoice(value);
    }

    // Don't render anything until mounted (avoid hydration mismatch)
    if (!mounted || choice !== null) return null;

    return (
        <div
            role="dialog"
            aria-label="Aviso de cookies"
            aria-live="polite"
            className="fixed inset-x-3 sm:inset-x-4 z-[60] mx-auto max-w-[640px] bg-white border border-gray-100 rounded-2xl shadow-[0_20px_60px_rgba(31,45,61,0.18)] p-5 md:p-6"
            style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))" }}
        >
            <div className="flex items-start gap-3">
                <div className="hidden sm:flex w-10 h-10 shrink-0 rounded-full bg-brand-50 items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-brand-700" aria-hidden="true">
                        <path d="M12 2a10 10 0 1 0 10 10c0-.6-.05-1.18-.14-1.75A3 3 0 0 1 17 7a3 3 0 0 1-3-3c-.57-.09-1.15-.14-1.75-.14A3 3 0 0 1 11 2H12Zm-3 7a1 1 0 1 1 0 2 1 1 0 0 1 0-2Zm6 2a1 1 0 1 1 0 2 1 1 0 0 1 0-2Zm-5 4a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z" />
                    </svg>
                </div>
                <div className="flex-1 min-w-0">
                    <h2 className="font-display font-bold text-base text-ink-900">Tu privacidad nos importa</h2>
                    <p className="mt-1 text-sm text-ink-500">
                        Usamos cookies esenciales para que la web funcione (sesión, formularios) y, con tu permiso,
                        cookies analíticas para mejorar el servicio. Consulta nuestra{" "}
                        <Link href="/cookies" className="text-brand-700 underline hover:text-brand-500">
                            política de cookies
                        </Link>
                        .
                    </p>
                    <div className="mt-4 flex flex-col sm:flex-row gap-2">
                        <button
                            type="button"
                            onClick={() => save("essential")}
                            className="text-sm px-4 py-2 rounded-full border-[1.5px] border-gray-200 text-ink-900 font-semibold hover:border-brand-500"
                        >
                            Solo esenciales
                        </button>
                        <button
                            type="button"
                            onClick={() => save("all")}
                            className="text-sm px-4 py-2 rounded-full bg-brand-500 text-white font-semibold hover:bg-brand-700"
                        >
                            Aceptar todas
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
