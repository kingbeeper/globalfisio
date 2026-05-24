"use client";

import { useEffect, useState } from "react";
import { navLinks } from "@/lib/data";
import { LogoMark } from "./Icons";

export default function Header() {
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);

    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    return (
        <header
            className={[
                "sticky top-0 left-0 right-0 z-50 bg-white transition-shadow",
                scrolled
                    ? "shadow-[0_4px_16px_rgba(31,45,61,0.08)] border-b border-gray-100"
                    : "border-b border-gray-100/60",
            ].join(" ")}
        >
            <div className="container-page flex items-center justify-between min-h-[76px]">
                <a href="#hero" className="inline-flex items-center gap-2.5 font-display font-bold text-xl text-night-900" aria-label="GlobalFisio, inicio">
                    <LogoMark className="w-9 h-9" primary="#0a1628" accent="#a8d922" />
                    <span>
                        Global<span className="text-accent-600 font-extrabold">Fisio</span>
                    </span>
                </a>

                {/* Mobile toggle */}
                <button
                    type="button"
                    className="md:hidden flex flex-col items-center justify-center gap-1.5 w-11 h-11 border border-gray-200 rounded-xl"
                    aria-expanded={open}
                    aria-controls="primaryNav"
                    aria-label={open ? "Cerrar menú" : "Abrir menú"}
                    onClick={() => setOpen(v => !v)}
                >
                    <span className={`block w-5 h-0.5 bg-ink-900 rounded transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
                    <span className={`block w-5 h-0.5 bg-ink-900 rounded transition-opacity ${open ? "opacity-0" : ""}`} />
                    <span className={`block w-5 h-0.5 bg-ink-900 rounded transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
                </button>

                {/* Nav */}
                <nav
                    id="primaryNav"
                    aria-label="Navegación principal"
                    className={[
                        "md:flex md:items-center",
                        "max-md:fixed max-md:inset-x-0 max-md:top-[76px] max-md:bottom-0 max-md:bg-white max-md:p-6 max-md:shadow-lg max-md:border-b max-md:border-gray-100 max-md:transition-transform",
                        open ? "max-md:translate-y-0" : "max-md:-translate-y-[110%]",
                    ].join(" ")}
                >
                    <ul className="flex flex-col md:flex-row md:items-center gap-1 md:gap-0.5">
                        {navLinks.map(link => (
                            <li key={link.href}>
                                <a
                                    href={link.href}
                                    onClick={() => setOpen(false)}
                                    className="block px-4 py-2.5 md:py-2 rounded-full text-ink-900 font-medium hover:bg-cream hover:text-brand-700 max-md:text-base text-[0.95rem]"
                                >
                                    {link.label}
                                </a>
                            </li>
                        ))}
                        <li className="max-md:mt-3">
                            <a
                                href="#booking"
                                onClick={() => setOpen(false)}
                                className="btn btn-accent btn-sm md:ml-2 max-md:w-full max-md:justify-center max-md:btn-lg"
                            >
                                Pedir cita →
                            </a>
                        </li>
                    </ul>
                </nav>
            </div>
        </header>
    );
}
