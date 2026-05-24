import Link from "next/link";
import { LogoMark } from "@/components/Icons";
import Footer from "@/components/Footer";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <header className="sticky top-0 z-50 bg-white border-b border-gray-100/60">
                <div className="container-page flex items-center justify-between min-h-[76px]">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2.5 font-display font-bold text-xl text-night-900"
                    >
                        <LogoMark className="w-9 h-9" primary="#0a1628" accent="#a8d922" />
                        <span>
                            Global<span className="text-accent-600 font-extrabold">Fisio</span>
                        </span>
                    </Link>
                    <Link href="/" className="text-sm font-bold uppercase tracking-wider text-night-900 hover:text-accent-600 transition">
                        ← Volver al sitio
                    </Link>
                </div>
            </header>

            <main className="container-page py-12 md:py-16 max-w-3xl">
                <article className="prose-fisio">{children}</article>
            </main>

            <Footer />
        </>
    );
}
