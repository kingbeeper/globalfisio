import { Suspense } from "react";
import Link from "next/link";
import LoginForm from "@/components/admin/LoginForm";
import { LogoMark } from "@/components/Icons";

export const metadata = { title: "Acceso · GlobalFisio Panel" };

export default function LoginPage() {
    return (
        <main className="min-h-screen grid md:grid-cols-[1.1fr_1fr]">
            {/* Left — brand / sport */}
            <aside className="hidden md:flex relative bg-night-900 text-white p-12 flex-col justify-between overflow-hidden">
                <div
                    aria-hidden="true"
                    className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full blur-3xl opacity-30"
                    style={{ background: "radial-gradient(circle, #c4f54a, transparent 60%)" }}
                />
                <Link href="/" className="relative inline-flex items-center gap-2.5 font-display font-bold text-xl text-white">
                    <LogoMark className="w-9 h-9" primary="#ffffff" accent="#c4f54a" />
                    <span>
                        Global<span className="text-accent-500">Fisio</span>
                    </span>
                </Link>

                <div className="relative">
                    <span className="eyebrow-sport">Panel interno</span>
                    <h1 className="headline text-5xl lg:text-6xl uppercase">
                        El control <br />
                        de tu <span className="text-accent-500">clínica</span>.
                    </h1>
                    <p className="mt-6 text-white/70 max-w-md">
                        Citas, pacientes, equipo, lista de espera, facturación, copiloto IA. Todo
                        bajo el mismo techo.
                    </p>
                </div>

                <p className="relative text-xs text-white/40 uppercase tracking-[0.2em]">
                    © {new Date().getFullYear()} GlobalFisio
                </p>
            </aside>

            {/* Right — form */}
            <section className="bg-cream flex items-center justify-center p-8 md:p-12">
                <div className="w-full max-w-md">
                    <Link href="/" className="md:hidden inline-flex items-center gap-2.5 font-display font-bold text-xl text-night-900 mb-8">
                        <LogoMark className="w-9 h-9" primary="#0a1628" accent="#a8d922" />
                        <span>
                            Global<span className="text-accent-600 font-extrabold">Fisio</span>
                        </span>
                    </Link>

                    <span className="eyebrow-sport">Acceso</span>
                    <h2 className="headline text-3xl md:text-4xl uppercase text-night-900 mb-2">
                        Entra al panel
                    </h2>
                    <p className="text-ink-500 mb-8 text-sm">
                        Introduce tus credenciales para gestionar las citas.
                    </p>

                    <Suspense fallback={<div className="h-32" />}>
                        <LoginForm />
                    </Suspense>

                    <p className="mt-8 text-xs text-ink-400 text-center uppercase tracking-wider">
                        ¿No eres del equipo? <Link href="/" className="text-night-900 hover:text-accent-600 transition font-bold">Vuelve al sitio →</Link>
                    </p>
                </div>
            </section>
        </main>
    );
}
