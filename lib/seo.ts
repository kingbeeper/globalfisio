import { contactInfo } from "@/lib/data";

/**
 * Public site URL. Override in production via NEXT_PUBLIC_SITE_URL.
 * (Don't read this on the server side — process.env works there too,
 * but NEXT_PUBLIC_ vars are inlined client-side too.)
 */
export const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3001";

export const SITE_NAME = "GlobalFisio";

/**
 * JSON-LD structured data for the clinic.
 * Renders as <script type="application/ld+json"> in the root layout.
 */
export function localBusinessJsonLd() {
    return {
        "@context": "https://schema.org",
        "@type": "MedicalBusiness",
        "@id": `${SITE_URL}/#clinic`,
        name: SITE_NAME,
        url: SITE_URL,
        image: `${SITE_URL}/og-image.png`,
        telephone: contactInfo.phoneTel,
        email: contactInfo.email,
        priceRange: "€€",
        medicalSpecialty: "Physiotherapy",
        address: {
            "@type": "PostalAddress",
            streetAddress: "Calle de Goya, 47",
            addressLocality: "Madrid",
            addressRegion: "Madrid",
            postalCode: "28001",
            addressCountry: "ES",
        },
        geo: {
            "@type": "GeoCoordinates",
            latitude: 40.4239,
            longitude: -3.6770,
        },
        openingHoursSpecification: [
            {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                opens: "09:00",
                closes: "21:00",
            },
            {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: ["Saturday"],
                opens: "10:00",
                closes: "14:00",
            },
        ],
        sameAs: [
            contactInfo.social.instagram,
            contactInfo.social.facebook,
            contactInfo.social.linkedin,
        ],
    };
}
