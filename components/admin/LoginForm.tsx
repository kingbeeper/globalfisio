"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useSearchParams } from "next/navigation";
import { loginAction } from "@/lib/actions";

const inputClass =
    "w-full text-base px-4 py-3 border-[1.5px] border-ink-900/15 bg-white text-ink-900 transition focus:outline-none focus:border-night-900 focus:shadow-[0_0_0_4px_var(--color-accent-400)]";

function Submit() {
    const { pending } = useFormStatus();
    return (
        <button type="submit" disabled={pending} className="btn btn-primary btn-lg w-full disabled:opacity-60">
            {pending ? "Entrando…" : "Entrar"}
        </button>
    );
}

export default function LoginForm() {
    const sp = useSearchParams();
    const from = sp.get("from") ?? "/admin";
    const [state, action] = useActionState(loginAction, undefined);

    return (
        <form action={action} className="grid gap-4">
            <input type="hidden" name="from" value={from} />

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">Email</span>
                <input type="email" name="email" required autoComplete="email" placeholder="admin@globalfisio.es" className={inputClass} />
            </label>

            <label className="block">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">Contraseña</span>
                <input type="password" name="password" required autoComplete="current-password" minLength={6} className={inputClass} />
            </label>

            <Submit />

            <p role="status" aria-live="polite" className="text-sm text-red-600 min-h-[1.2em] text-center">
                {state?.error ?? ""}
            </p>
        </form>
    );
}
