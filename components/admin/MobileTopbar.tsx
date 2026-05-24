"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/actions";
import { LogoMark } from "@/components/Icons";

const items = [
    { href: "/admin", label: "Resumen", exact: true },
    { href: "/admin/calendario", label: "Calendario" },
    { href: "/admin/citas", label: "Citas" },
    { href: "/admin/pacientes", label: "Pacientes" },
    { href: "/admin/equipo", label: "Equipo" },
    { href: "/admin/lista-espera", label: "Lista de espera" },
    { href: "/admin/tareas", label: "Tareas" },
    { href: "/admin/blog", label: "Blog" },
    { href: "/admin/facturas", label: "Facturas" },
    { href: "/admin/configuracion", label: "Configuración" },
    { href: "/admin/citas/nueva", label: "Nueva cita" },
];

export default function MobileTopbar({ userName }: { userName: string }) {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    return (
        <div className="md:hidden sticky top-0 z-30 bg-night-900 text-white border-b border-white/10">
            <div className="flex items-center justify-between px-4 py-3">
                <Link href="/admin" className="inline-flex items-center gap-2 font-display font-bold text-white">
                    <LogoMark className="w-7 h-7" primary="#ffffff" accent="#c4f54a" />
                    <span>
                        Global<span className="text-accent-500">Fisio</span>
                    </span>
                </Link>
                <button
                    type="button"
                    onClick={() => setOpen(v => !v)}
                    className="flex flex-col items-center justify-center gap-1.5 w-10 h-10 border border-white/20 rounded-lg"
                    aria-label={open ? "Cerrar menú" : "Abrir menú"}
                    aria-expanded={open}
                >
                    <span className={`block w-4 h-0.5 bg-white rounded transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
                    <span className={`block w-4 h-0.5 bg-white rounded transition-opacity ${open ? "opacity-0" : ""}`} />
                    <span className={`block w-4 h-0.5 bg-white rounded transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
                </button>
            </div>
            {open && (
                <div className="border-t border-white/10 px-4 py-3 grid gap-0.5">
                    {items.map(i => {
                        const active = i.exact ? pathname === i.href : pathname.startsWith(i.href);
                        return (
                            <Link
                                key={i.href}
                                href={i.href}
                                onClick={() => setOpen(false)}
                                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${active ? "bg-white/10 text-accent-500" : "text-white/75 hover:bg-white/5 hover:text-white"}`}
                            >
                                {i.label}
                            </Link>
                        );
                    })}
                    <div className="flex items-center justify-between mt-2 pt-3 border-t border-white/10 text-xs text-white/50">
                        <span>{userName}</span>
                        <form action={logoutAction}>
                            <button type="submit" className="text-accent-500 font-bold uppercase tracking-wider">Cerrar sesión</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
