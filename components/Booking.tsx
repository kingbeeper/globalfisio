"use client";

import { useActionState, useMemo, useRef } from "react";
import { useFormStatus } from "react-dom";
import { services } from "@/lib/data";
import { createPublicBooking, type BookingState } from "@/lib/actions";

const inputClass =
    "w-full font-sans text-base px-4 py-3 border-[1.5px] border-gray-200 rounded-2xl bg-white text-ink-900 transition focus:outline-none focus:border-night-900 focus:shadow-[0_0_0_4px_var(--color-accent-400)]";

const initial: BookingState = {};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button type="submit" disabled={pending} className="btn btn-primary btn-lg w-full disabled:opacity-60 disabled:cursor-not-allowed">
            {pending ? "Enviando…" : "Solicitar cita"}
        </button>
    );
}

export default function Booking() {
    const [state, formAction] = useActionState(createPublicBooking, initial);
    const formRef = useRef<HTMLFormElement>(null);

    const minDate = useMemo(() => {
        const t = new Date();
        t.setDate(t.getDate() + 1);
        return t.toISOString().split("T")[0];
    }, []);

    // Reset form after success
    if (state.ok && formRef.current) formRef.current.reset();

    return (
        <section id="booking" className="py-24 md:py-32 bg-night-900 text-white">
            <div className="container-page grid gap-12 md:grid-cols-[0.9fr_1.1fr] items-start">
                <div className="reveal pt-4">
                    <span className="eyebrow-sport">Pide tu cita</span>
                    <h2 className="headline text-4xl md:text-6xl uppercase">
                        Tu próxima sesión, <br />
                        <span className="text-accent-500">en menos de un minuto.</span>
                    </h2>
                    <p className="mt-6 text-white/75 text-[1.05rem] max-w-md">
                        Elige el horario que mejor te venga. Confirmamos tu cita por WhatsApp o
                        email en menos de 24 h laborables.
                    </p>
                    <ul className="grid gap-3 mt-8">
                        <li className="bg-night-800 border border-white/10 px-4 py-3 text-[0.95rem] text-white/75">
                            <strong className="text-white">Primera valoración</strong> de 60 minutos.
                        </li>
                        <li className="bg-night-800 border border-white/10 px-4 py-3 text-[0.95rem] text-white/75">
                            Cancelación gratuita con <strong className="text-white">24 h</strong> de antelación.
                        </li>
                        <li className="bg-night-800 border border-white/10 px-4 py-3 text-[0.95rem] text-white/75">
                            ¿No encuentras hueco?{" "}
                            <a href="/lista-espera" className="text-accent-500 hover:text-accent-400 underline-offset-2 hover:underline">
                                Apúntate a la lista de espera →
                            </a>
                        </li>
                    </ul>
                </div>

                <form
                    ref={formRef}
                    action={formAction}
                    className="reveal bg-white p-7 rounded-3xl shadow-[0_20px_60px_rgba(31,45,61,0.10)] border border-gray-100"
                >
                    <label className="block mb-4">
                        <span className="block text-sm font-medium text-ink-900 mb-1.5">Nombre completo</span>
                        <input type="text" name="name" required autoComplete="name" placeholder="Marta García" className={inputClass} />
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
                            <input type="email" name="email" required autoComplete="email" placeholder="tu@email.com" className={inputClass} />
                            <FieldError errors={state.fieldErrors?.email} />
                        </label>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4 mb-4">
                        <label className="block">
                            <span className="block text-sm font-medium text-ink-900 mb-1.5">Servicio</span>
                            <select name="service" required defaultValue="" className={inputClass}>
                                <option value="" disabled>Selecciona…</option>
                                {services.map(s => (
                                    <option key={s.title}>{s.title}</option>
                                ))}
                            </select>
                            <FieldError errors={state.fieldErrors?.service} />
                        </label>
                        <label className="block">
                            <span className="block text-sm font-medium text-ink-900 mb-1.5">Fecha preferida</span>
                            <input type="date" name="date" required min={minDate} className={inputClass} />
                            <FieldError errors={state.fieldErrors?.preferredDate} />
                        </label>
                    </div>

                    <label className="block mb-4">
                        <span className="block text-sm font-medium text-ink-900 mb-1.5">
                            Cuéntanos qué te ocurre <span className="font-normal text-ink-400">(opcional)</span>
                        </span>
                        <textarea
                            name="message"
                            rows={3}
                            placeholder="Por ejemplo: molestias en la zona lumbar desde hace 2 semanas…"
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
                            ? "¡Gracias! Hemos recibido tu solicitud. Te confirmamos la cita en menos de 24 h."
                            : state.error ?? ""}
                    </p>
                </form>
            </div>
        </section>
    );
}

function FieldError({ errors }: { errors?: string[] }) {
    if (!errors?.length) return null;
    return <span className="block mt-1 text-xs text-red-600">{errors[0]}</span>;
}
