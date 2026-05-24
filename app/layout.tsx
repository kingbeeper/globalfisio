import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import CookieConsent from "@/components/CookieConsent";
import { SITE_URL, localBusinessJsonLd } from "@/lib/seo";
import "./globals.css";

const inter = Inter({
    subsets: ["latin"],
    display: "swap",
    variable: "--font-inter",
});

const jakarta = Plus_Jakarta_Sans({
    subsets: ["latin"],
    display: "swap",
    weight: ["600", "700", "800"],
    variable: "--font-jakarta",
});

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    display: "swap",
    weight: ["500", "700"],
    variable: "--font-space-grotesk",
});

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: "GlobalFisio · Clínica de Fisioterapia en Madrid",
        template: "%s · GlobalFisio",
    },
    description:
        "Clínica de fisioterapia en el barrio de Salamanca, Madrid. Fisioterapia deportiva, terapia manual, rehabilitación y osteopatía. Pide tu cita online.",
    keywords: [
        "fisioterapia Madrid",
        "fisioterapia Salamanca Madrid",
        "fisioterapeuta Goya",
        "rehabilitación Madrid",
        "osteopatía Madrid",
        "fisioterapia deportiva",
    ],
    authors: [{ name: "GlobalFisio" }],
    alternates: { canonical: "/" },
    openGraph: {
        title: "GlobalFisio · Clínica de Fisioterapia en Madrid",
        description:
            "Cuidamos tu cuerpo con tratamientos personalizados. Pide tu cita en el corazón del barrio de Salamanca.",
        url: SITE_URL,
        siteName: "GlobalFisio",
        type: "website",
        locale: "es_ES",
    },
    twitter: {
        card: "summary_large_image",
        title: "GlobalFisio · Clínica de Fisioterapia en Madrid",
        description:
            "Cuidamos tu cuerpo con tratamientos personalizados. Pide tu cita en el corazón del barrio de Salamanca.",
    },
    robots: { index: true, follow: true },
};

export const viewport: Viewport = {
    themeColor: "#4A90C2",
    width: "device-width",
    initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="es" className={`${inter.variable} ${jakarta.variable} ${spaceGrotesk.variable}`}>
            <body>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd()) }}
                />
                <a
                    href="#main"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-[100] focus:bg-brand-500 focus:text-white focus:px-4 focus:py-2 focus:rounded-br-md"
                >
                    Saltar al contenido principal
                </a>
                {children}
                <CookieConsent />
            </body>
        </html>
    );
}
