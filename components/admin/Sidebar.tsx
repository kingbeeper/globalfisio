"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/actions";
import { LogoMark } from "@/components/Icons";

const navItems = [
    { href: "/admin", label: "Resumen", icon: DashIcon, exact: true },
    { href: "/admin/calendario", label: "Calendario", icon: CalendarIcon },
    { href: "/admin/citas", label: "Citas", icon: ListIcon },
    { href: "/admin/pacientes", label: "Pacientes", icon: UserIcon },
    { href: "/admin/equipo", label: "Equipo", icon: TeamIcon },
    { href: "/admin/lista-espera", label: "Lista de espera", icon: HourglassIcon },
    { href: "/admin/tareas", label: "Tareas", icon: CheckIcon },
    { href: "/admin/blog", label: "Blog", icon: BlogIcon },
    { href: "/admin/facturas", label: "Facturas", icon: InvoiceIcon },
    { href: "/admin/configuracion", label: "Configuración", icon: GearIcon },
    { href: "/admin/citas/nueva", label: "Nueva cita", icon: PlusIcon },
];

export default function Sidebar({ userName, userEmail }: { userName: string; userEmail: string }) {
    const pathname = usePathname();

    return (
        <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 md:bg-night-900 md:text-white">
            <div className="px-6 py-5 border-b border-white/10">
                <Link href="/admin" className="inline-flex items-center gap-2.5 headline text-base md:text-lg uppercase text-night-900 text-white">
                    <LogoMark className="w-8 h-8" primary="#ffffff" accent="#c4f54a" />
                    <span>
                        Global<span className="text-accent-500">Fisio</span>
                    </span>
                </Link>
                <p className="mt-1 text-[10px] text-white/40 uppercase tracking-[0.22em]">Panel</p>
            </div>

            <nav className="flex-1 px-3 py-4 overflow-y-auto">
                <ul className="grid gap-0.5">
                    {navItems.map(item => {
                        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                        const Icon = item.icon;
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={[
                                        "relative flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition rounded-lg",
                                        active
                                            ? "bg-white/5 text-accent-500"
                                            : "text-white/65 hover:bg-white/5 hover:text-white",
                                    ].join(" ")}
                                >
                                    {active && (
                                        <span aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] bg-accent-500 rounded-r" />
                                    )}
                                    <Icon className={`w-5 h-5 ${active ? "fill-accent-500" : "fill-white/50"}`} />
                                    {item.label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <div className="px-3 pb-4">
                <div className="px-3 py-3 rounded-lg bg-white/5 border border-white/10">
                    <p className="text-sm font-semibold text-white truncate">{userName}</p>
                    <p className="text-xs text-white/50 truncate">{userEmail}</p>
                    <form action={logoutAction} className="mt-2">
                        <button
                            type="submit"
                            className="text-xs font-bold uppercase tracking-wider text-accent-500 hover:text-accent-400 transition"
                        >
                            Cerrar sesión →
                        </button>
                    </form>
                </div>
                <Link href="/" className="block mt-3 px-3 text-xs text-white/40 hover:text-accent-500 transition uppercase tracking-wider">
                    ← Ver sitio público
                </Link>
            </div>
        </aside>
    );
}

function DashIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z" />
        </svg>
    );
}
function ListIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M4 6h16v2H4V6Zm0 5h16v2H4v-2Zm0 5h16v2H4v-2Z" />
        </svg>
    );
}
function PlusIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z" />
        </svg>
    );
}
function UserIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M12 12a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm0 2c4.4 0 8 2.2 8 5v1H4v-1c0-2.8 3.6-5 8-5Z" />
        </svg>
    );
}
function CheckIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M4 4h16v16H4V4Zm2 2v12h12V6H6Zm5.3 9.2-3-3 1.4-1.4 1.6 1.6 4.6-4.6L17.3 9l-6 6.2Z" />
        </svg>
    );
}
function BlogIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M5 3h11l4 4v14H5V3Zm2 2v14h12V8h-4V5H7Zm2 4h6v2H9V9Zm0 4h10v2H9v-2Zm0 4h10v2H9v-2Z" />
        </svg>
    );
}
function CalendarIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M7 2h2v2h6V2h2v2h3v18H4V4h3V2Zm-1 8v10h12V10H6Zm0-2h12V6H6v2Z" />
        </svg>
    );
}
function TeamIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm8 0a3 3 0 1 1 0-6 3 3 0 0 1 0 6ZM2 19c0-2.8 2.7-5 6-5s6 2.2 6 5v1H2v-1Zm14-5c2.7 0 6 1.5 6 5v1h-6v-1c0-1.7-.5-3.1-1.4-4.2.5-.5 1-.8 1.4-.8Z" />
        </svg>
    );
}
function InvoiceIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M6 2h12v20l-3-2-3 2-3-2-3 2V2Zm2 5v2h8V7H8Zm0 4v2h8v-2H8Zm0 4v2h5v-2H8Z" />
        </svg>
    );
}
function GearIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M19.4 13a7.5 7.5 0 0 0 0-2l2-1.5-2-3.4-2.4.9a7.5 7.5 0 0 0-1.7-1l-.4-2.5h-4l-.4 2.5a7.5 7.5 0 0 0-1.7 1l-2.4-.9-2 3.4 2 1.5a7.5 7.5 0 0 0 0 2l-2 1.5 2 3.4 2.4-.9a7.5 7.5 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.5 7.5 0 0 0 1.7-1l2.4.9 2-3.4-2-1.5ZM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" />
        </svg>
    );
}
function HourglassIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M6 2h12v2h-1v3a5 5 0 0 1-2.5 4.33L13 12l1.5.67A5 5 0 0 1 17 17v3h1v2H6v-2h1v-3a5 5 0 0 1 2.5-4.33L11 12l-1.5-.67A5 5 0 0 1 7 7V4H6V2Zm3 2v3a3 3 0 0 0 1.5 2.6L12 10.27l1.5-.67A3 3 0 0 0 15 7V4H9Zm0 16h6v-3a3 3 0 0 0-1.5-2.6L12 13.73l-1.5.67A3 3 0 0 0 9 17v3Z" />
        </svg>
    );
}
