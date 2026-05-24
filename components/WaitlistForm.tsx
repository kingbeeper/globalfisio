"use client";

import { useActionState, useMemo, useRef } from "react";
import { useFormStatus } from "react-dom";
import { services } from "@/lib/data";
import { createPublicWaitlistEntry, type WaitlistState } from "@/lib/actions";

const inputClass =
    "w-full font-sans text-base px-4 py-3 border-[1.5px] border-gray-200 rounded-2xl bg-white text-ink-900 transition focus:outline-none focus:border-night-900 focus:shadow-[0_0_0_4px_var(--color-accent-400)]";

const initial: WaitlistState = {};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button type="submit" disabled={pending} className="btn btn-primary btn-lg w-full disabled:opacity-60 disabled:cursor-not-allowed">
            {pending ? "Enviando…" : "Apuntarme a la lista"}
        </button>
    );
}

export default function WaitlistForm() {
    const [state, formAction] = useActionState(createPublicWaitlistEntry, initial);
    const formRef = useRef<HTMLFormElement>(null);

    const minDate = useMemo(() => {
        const t = new Date();
        return t.toISOString().split("T")[0];
    }, []);

    if (state.ok && formRef.current) formRef.current.reset();

    return (
        <form
            ref={formRef}
            action={formAction}
            className="bg-white p-7 rounded-3xl shadow-[0_20px_60px_rgba(31,45,61,0.10)] border border-gray-100"
        >
            <label className="block mb-4">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">Nombre completo</span>
                <input type="text" name="name" required autoComplete="name" className={inputClass} />
                <FieldError errors={state.fieldErrors?.name} />
            </label>

            <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Teléfono</span>
                    <input
                        type="tel"
                        name="phone"
                        required
                        autoComplete="tel"
                        placeholder="600 123 456"
                        pattern="^[\d\s+()-]{9,}$"
                        className={inputClass}
                    />
                    <FieldError errors={state.fieldErrors?.phone} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Email</span>
                    <input type="email" name="email" required autoComplete="email" className={inputClass} />
                    <FieldError errors={state.fieldErrors?.email} />
                </label>
            </div>

            <label className="block mb-4">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">Servicio</span>
                <select name="service" required defaultValue="" className={inputClass}>
                    <option value="" disabled>Selecciona…</option>
                    {services.map(s => (
                        <option key={s.title}>{s.title}</option>
                    ))}
                </select>
                <FieldError errors={state.fieldErrors?.service} />
            </label>

            <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">
                        A partir de <span className="font-normal text-ink-400">(opcional)</span>
                    </span>
                    <input type="date" name="earliestDate" min={minDate} className={inputClass} />
                    <FieldError errors={state.fieldErrors?.earliestDate} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">
                        Hasta <span className="font-normal text-ink-400">(opcional)</span>
                    </span>
                    <input type="date" name="latestDate" min={minDate} className={inputClass} />
                    <FieldError errors={state.fieldErrors?.latestDate} />
                </label>
            </div>

            <label className="block mb-4">
                <span className="block text-sm font-medium text-ink-900 mb-1.5">
                    Comentarios <span className="font-normal text-ink-400">(opcional)</span>
                </span>
                <textarea
                    name="notes"
                    rows={3}
                    placeholder="Por ejemplo: prefiero tardes, mejor martes o jueves…"
                    className={`${inputClass} resize-y min-h-[80px]`}
                />
            </label>

            <label className="flex items-start gap-2.5 mb-5 text-sm text-ink-500 cursor-pointer">
                <input type="checkbox" name="rgpd" required className="mt-1 accent-[color:var(--color-night-900)]" />
                <span>
                    He leído y acepto la{" "}
                    <a href="/privacidad" target="_blank" rel="noopener" className="text-night-900 hover:text-accent-600 underline-offset-2 hover:underline">
                        política de privacidad
                    </a>.
                </span>
            </label>

            <SubmitButton />

            <p
                role="status"
                aria-live="polite"
                className={`mt-4 text-[0.95rem] min-h-[1.2em] ${state.error ? "text-red-600" : "text-mint-600"}`}
            >
                {state.ok
                    ? "¡Listo! Te avisaremos por email en cuanto se libere un hueco que encaje."
                    : state.error ?? ""}
            </p>
        </form>
    );
}

function FieldError({ errors }: { errors?: string[] }) {
    if (!errors?.length) return null;
    return <span className="block mt-1 text-xs text-red-600">{errors[0]}</span>;
}
