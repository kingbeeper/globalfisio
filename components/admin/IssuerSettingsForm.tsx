"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateIssuerSettings } from "@/lib/actions";

const inputClass =
    "w-full text-base px-4 py-3 border-[1.5px] border-gray-200 rounded-2xl bg-white text-ink-900 transition focus:outline-none focus:border-night-900 focus:shadow-[0_0_0_4px_var(--color-accent-400)]";

export type IssuerInitial = {
    name: string;
    nif: string;
    address: string;
    postalCode: string;
    city: string;
    province: string;
    country: string;
    email: string;
    phone: string;
    verifactuProduction: boolean;
};

export default function IssuerSettingsForm({ initial }: { initial: IssuerInitial }) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [savedMsg, setSavedMsg] = useState<string | null>(null);
    const [pending, start] = useTransition();

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setSavedMsg(null);
        const data = new FormData(e.currentTarget);
        start(async () => {
            const res = await updateIssuerSettings(data);
            if (res?.ok) {
                setSavedMsg("Datos guardados.");
                router.refresh();
            } else {
                setError(res?.error ?? "No se pudo guardar.");
            }
        });
    }

    return (
        <form onSubmit={handleSubmit} className="grid gap-5">
            <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Razón social / Nombre fiscal</span>
                    <input name="name" required defaultValue={initial.name} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">NIF / CIF</span>
                    <input name="nif" required defaultValue={initial.nif} className={inputClass} />
                </label>
                <label className="block md:col-span-2">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Dirección fiscal</span>
                    <input name="address" required defaultValue={initial.address} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Código postal</span>
                    <input name="postalCode" required defaultValue={initial.postalCode} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Ciudad</span>
                    <input name="city" required defaultValue={initial.city} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Provincia</span>
                    <input name="province" required defaultValue={initial.province} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">País</span>
                    <input name="country" defaultValue={initial.country} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Email</span>
                    <input type="email" name="email" defaultValue={initial.email} className={inputClass} />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-ink-900 mb-1.5">Teléfono</span>
                    <input name="phone" defaultValue={initial.phone} className={inputClass} />
                </label>
            </div>

            <label className="flex items-start gap-2.5 text-sm text-ink-500 cursor-pointer">
                <input
                    type="checkbox"
                    name="verifactuProduction"
                    defaultChecked={initial.verifactuProduction}
                    className="mt-1 accent-[color:var(--color-night-900)]"
                />
                <span>
                    Usar URL de <strong>producción</strong> de AEAT para el QR Verifactu. Déjalo desmarcado mientras
                    pruebas — usará la URL de pre-producción.
                </span>
            </label>

            <div className="flex items-center gap-3 pt-2">
                <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
                    {pending ? "Guardando…" : "Guardar"}
                </button>
                {savedMsg && <span className="text-sm text-mint-600">{savedMsg}</span>}
                {error && <span className="text-sm text-red-600">{error}</span>}
            </div>
        </form>
    );
}
