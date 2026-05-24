export type ServiceFaq = { q: string; a: string };

export type Service = {
    title: string;
    slug: string;
    description: string;       // tarjeta resumen
    longDescription: string;   // página de detalle (intro)
    iconPath: string;          // SVG path data
    indications: string[];     // motivos de consulta habituales
    benefits: string[];        // qué consigue el paciente
    faqs: ServiceFaq[];
};

// NOTA AL IMPLANTADOR: los textos clínicos son una plantilla orientativa.
// Antes de publicar revisa cada apartado con un fisioterapeuta colegiado para
// asegurar que refleja la práctica real de la clínica y la evidencia disponible.

export const services: Service[] = [
    {
        title: "Fisioterapia deportiva",
        slug: "fisioterapia-deportiva",
        description:
            "Prevención y tratamiento de lesiones para deportistas amateur y profesionales. Volvemos a tu deporte sin dolor.",
        longDescription:
            "Diseñamos planes de tratamiento específicos para deportistas, combinando terapia manual, ejercicio terapéutico y readaptación deportiva. Nuestro objetivo es que vuelvas a tu actividad con mejor rendimiento del que tenías antes de la lesión y con un plan claro para evitar recaídas.",
        iconPath:
            "M13.5 5.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-1 3h-2L8 14l-3 1 .5 1.8 3.5-1 1.5-3 1 2-2 4 1.7 1 2.3-4.5 2 1.8V20h2v-4.2l-3-2.7 1-3.6 2 1.5L17 9l-3-2-1.5 1.5Z",
        indications: [
            "Esguinces de tobillo, rodilla o muñeca",
            "Lesiones musculares (roturas fibrilares, contracturas)",
            "Tendinopatías (Aquiles, rotuliana, codo de tenista)",
            "Dolor postesfuerzo y sobrecargas por entrenamiento",
        ],
        benefits: [
            "Recuperación más rápida y segura del tejido lesionado",
            "Plan de readaptación progresivo hasta tu gesto deportivo",
            "Educación en prevención: cómo entrenar para no recaer",
            "Coordinación con tu entrenador o club si lo necesitas",
        ],
        faqs: [
            {
                q: "¿En cuánto tiempo podré volver a entrenar?",
                a: "Depende de la lesión y de tu nivel previo. En la primera valoración pautamos un calendario realista que solemos cumplir, con hitos intermedios.",
            },
            {
                q: "¿Tratáis a deportistas no profesionales?",
                a: "Sí. Tratamos a corredores populares, ciclistas de fin de semana, padel-amateurs, etc. La metodología es la misma: adaptada a tus objetivos.",
            },
            {
                q: "¿Hace falta una prescripción médica?",
                a: "No es necesaria para acudir. Si tu médico te ha derivado, trae el informe y lo integramos en el tratamiento.",
            },
        ],
    },
    {
        title: "Terapia manual",
        slug: "terapia-manual",
        description:
            "Técnicas avanzadas de movilización articular y tejidos blandos para aliviar el dolor y mejorar la movilidad.",
        longDescription:
            "Aplicamos técnicas de movilización articular, miofascial y neurodinámica con un razonamiento clínico riguroso. Combinamos manos expertas con ejercicio terapéutico para que el alivio se consolide en el tiempo, no solo en la camilla.",
        iconPath:
            "M8 4a3 3 0 0 1 3 3v4h2V7a3 3 0 1 1 6 0v5a7 7 0 0 1-7 7H8a5 5 0 0 1-5-5V7a3 3 0 0 1 3-3h2Zm0 2H6a1 1 0 0 0-1 1v7a3 3 0 0 0 3 3h4a5 5 0 0 0 5-5V7a1 1 0 1 0-2 0v6h-6V7a1 1 0 0 0-1-1Z",
        indications: [
            "Cervicalgias y dolores de cabeza de origen cervical",
            "Lumbalgias agudas y crónicas",
            "Tendinitis y dolores articulares",
            "Restricción de movilidad tras inmovilización o cirugía",
        ],
        benefits: [
            "Alivio del dolor desde las primeras sesiones",
            "Mejora del rango articular y la calidad del movimiento",
            "Reducción de la tensión muscular y mejor descanso",
            "Plan de mantenimiento para no depender del fisio",
        ],
        faqs: [
            {
                q: "¿Cuántas sesiones suelen necesitarse?",
                a: "Para procesos agudos, entre 3 y 6 sesiones. Para procesos crónicos, te proponemos un plan inicial de valoración y reevaluamos al cuarto encuentro.",
            },
            {
                q: "¿Es doloroso?",
                a: "Algunas técnicas pueden generar molestia controlada, siempre dentro de tu umbral. Te explicamos qué vamos a hacer antes y adaptamos la intensidad.",
            },
            {
                q: "¿Puedo ir si estoy en una fase muy aguda?",
                a: "Sí. Adaptamos las técnicas a la fase del proceso. En fases agudas trabajamos sobre todo con técnicas suaves y educación.",
            },
        ],
    },
    {
        title: "Rehabilitación",
        slug: "rehabilitacion",
        description:
            "Recuperación tras cirugía, traumatismos o procesos crónicos con ejercicio terapéutico supervisado.",
        longDescription:
            "Acompañamos todo el proceso de recuperación postquirúrgico o postraumático: desde la fase de protección hasta la vuelta a la vida activa. Trabajamos con tu cirujano o médico de referencia para que el plan respete los plazos biológicos y maximice tu funcionalidad.",
        iconPath:
            "M4 12a8 8 0 0 1 16 0h-2a6 6 0 0 0-12 0H4Zm8-5a5 5 0 0 1 5 5h-2a3 3 0 0 0-6 0H7a5 5 0 0 1 5-5Zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm-9 9h18v2H3v-2Z",
        indications: [
            "Postoperatorio de ligamentos (LCA, LCP, meniscos)",
            "Recuperación de prótesis de rodilla o cadera",
            "Fracturas y luxaciones tras retirada de inmovilización",
            "Procesos neurológicos leves y dolor crónico",
        ],
        benefits: [
            "Recuperación funcional con criterios objetivos (fuerza, rango, equilibrio)",
            "Ejercicio terapéutico progresivo y supervisado",
            "Coordinación con tu equipo médico",
            "Plan de mantenimiento para conservar lo conseguido",
        ],
        faqs: [
            {
                q: "¿Cuándo es buen momento para empezar tras una cirugía?",
                a: "Habitualmente al recibir el alta médica para iniciar rehabilitación. Trae el informe quirúrgico y el protocolo de tu cirujano y lo integramos.",
            },
            {
                q: "¿Trabajáis con seguros?",
                a: "Atendemos a pacientes privados. Te facilitamos factura desglosada por si tu seguro la reembolsa.",
            },
            {
                q: "¿Hace falta una valoración previa?",
                a: "Sí, la primera sesión es siempre de valoración completa (60 min). De ahí sale el plan personalizado.",
            },
        ],
    },
    {
        title: "Osteopatía",
        slug: "osteopatia",
        description:
            "Abordaje global del cuerpo para tratar disfunciones musculoesqueléticas, viscerales y craneales.",
        longDescription:
            "La osteopatía busca el equilibrio funcional del cuerpo con una visión integradora. Combinamos abordaje musculoesquelético, visceral y craneal con razonamiento clínico para tratar el origen de las molestias y no solo el síntoma.",
        iconPath:
            "M12 2a5 5 0 0 1 5 5c0 2-1 3.5-2.5 5L12 14l-2.5-2C8 10.5 7 9 7 7a5 5 0 0 1 5-5Zm0 14 4 2.5V22l-4-2-4 2v-3.5L12 16Z",
        indications: [
            "Dolores recurrentes sin causa traumática clara",
            "Cefaleas tensionales y migrañas",
            "Molestias digestivas funcionales (reflujo, estreñimiento)",
            "Dolor postural y tensión generalizada",
        ],
        benefits: [
            "Visión global: tratamos relaciones entre estructuras",
            "Técnicas suaves, aptas para la mayoría de pacientes",
            "Buen complemento a otros tratamientos médicos",
            "Recomendaciones para el día a día (postura, hábitos)",
        ],
        faqs: [
            {
                q: "¿En qué se diferencia de la fisioterapia tradicional?",
                a: "La osteopatía añade una visión global del organismo, valorando relaciones a distancia entre estructuras. Trabajamos a menudo combinándolas.",
            },
            {
                q: "¿Es segura durante el embarazo?",
                a: "Sí, con las adaptaciones propias del estado. Tenemos experiencia tratando molestias lumbares y pélvicas del embarazo.",
            },
            {
                q: "¿Tratáis a niños?",
                a: "Sí. Atendemos osteopatía pediátrica para cólicos del lactante, plagiocefalias y problemas posturales infantiles.",
            },
        ],
    },
    {
        title: "Punción seca",
        slug: "puncion-seca",
        description:
            "Tratamiento específico para puntos gatillo musculares, ideal para dolores crónicos y contracturas.",
        longDescription:
            "La punción seca usa agujas filiformes (similares a las de acupuntura) para desactivar los puntos gatillo miofasciales — esos puntos hipersensibles dentro del músculo que generan dolor local y referido. La combinamos con ejercicio para evitar que vuelvan a aparecer.",
        iconPath:
            "M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0Zm9-7a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm-1 3h2v5l4 2-1 1.7L11 14V8Z",
        indications: [
            "Contracturas musculares resistentes a otras técnicas",
            "Dolor cervical y mandibular crónico",
            "Síndromes miofasciales (lumbar, glúteo, gemelos)",
            "Cefaleas tensionales con puntos cervicales activos",
        ],
        benefits: [
            "Resultados rápidos en puntos gatillo activos",
            "Técnica realizada por fisios con formación específica",
            "Material desechable de un solo uso (esterilidad garantizada)",
            "Trabajamos siempre en combinación con movimiento",
        ],
        faqs: [
            {
                q: "¿Duele?",
                a: "Se siente un \"pinchazo\" breve seguido de una contracción local. Lo más habitual es notar molestia los 1-2 días siguientes, como una agujetas.",
            },
            {
                q: "¿Tiene efectos secundarios?",
                a: "Puede aparecer pequeño hematoma o dolor local 24-48h, que cede solo. Te explicamos qué esperar y cómo gestionarlo.",
            },
            {
                q: "¿No es lo mismo que acupuntura?",
                a: "No. Las agujas son similares pero el razonamiento es distinto: la punción seca se basa en anatomía y fisiología del dolor muscular, no en meridianos energéticos.",
            },
        ],
    },
    {
        title: "Suelo pélvico",
        slug: "suelo-pelvico",
        description:
            "Valoración y tratamiento de la musculatura pélvica en pre y postparto, incontinencia y dolor pélvico.",
        longDescription:
            "La fisioterapia del suelo pélvico es un área especializada que abordamos con discreción, empatía y rigor. Trabajamos pre y postparto, incontinencias, dolor pélvico y preparación al parto, siempre en un espacio reservado y con consentimiento informado.",
        iconPath:
            "M12 2c4 4 6 7 6 11a6 6 0 1 1-12 0c0-4 2-7 6-11Zm0 3.6C9.4 8.4 8 10.6 8 13a4 4 0 0 0 8 0c0-2.4-1.4-4.6-4-7.4Z",
        indications: [
            "Incontinencia urinaria de esfuerzo o de urgencia",
            "Postparto: recuperación abdomino-pélvica",
            "Preparación al parto en el tercer trimestre",
            "Dolor pélvico crónico y disfunciones sexuales",
        ],
        benefits: [
            "Profesional especializada con formación específica",
            "Sala privada y trato discreto",
            "Plan adaptado a tu situación (no \"un protocolo igual para todas\")",
            "Resultados medibles con escalas validadas",
        ],
        faqs: [
            {
                q: "¿Hay que hacer valoración interna?",
                a: "La valoración interna es la más precisa, pero solo se realiza con consentimiento explícito. Existen alternativas externas y de imagen si no te sientes cómoda.",
            },
            {
                q: "¿En qué momento del postparto puedo acudir?",
                a: "Recomendamos la primera valoración entre la 6ª y la 8ª semana postparto, una vez recibida el alta ginecológica.",
            },
            {
                q: "¿Atendéis a hombres?",
                a: "Sí. Tratamos disfunciones pélvicas masculinas (postcirugía prostática, dolor pélvico, etc.) en sala privada.",
            },
        ],
    },
];

export function getServiceBySlug(slug: string): Service | undefined {
    return services.find(s => s.slug === slug);
}

export type Testimonial = {
    initials: string;
    color: string;
    name: string;
    role: string;
    quote: string;
};

export const testimonials: Testimonial[] = [
    {
        initials: "LM",
        color: "#A9D6E5",
        name: "Laura Martín",
        role: "Diseñadora gráfica",
        quote:
            "Fui con una lumbalgia que arrastraba meses y, en pocas sesiones, recuperé la movilidad. El equipo es atento, profesional y te explican todo con detalle.",
    },
    {
        initials: "JR",
        color: "#7FCAA8",
        name: "Javier Romero",
        role: "Deportista amateur",
        quote:
            "Tras una operación de rodilla, su programa de rehabilitación me devolvió al fútbol. No solo te tratan: te enseñan a cuidarte. 100% recomendable.",
    },
    {
        initials: "CS",
        color: "#F4C4B7",
        name: "Carmen Sánchez",
        role: "Profesora",
        quote:
            "He probado varios centros y este es, sin duda, el mejor. Trato cercano, instalaciones cómodas y resultados reales desde la primera sesión.",
    },
];

export type NavLink = { href: string; label: string };

export const navLinks: NavLink[] = [
    { href: "/#about", label: "Equipo" },
    { href: "/#services", label: "Servicios" },
    { href: "/blog", label: "Blog" },
    { href: "/#booking", label: "Reservas" },
    { href: "/#testimonials", label: "Opiniones" },
    { href: "/#contact", label: "Contacto" },
];

// Photos — placeholders curated from Unsplash. Substituir por fotos reales del
// equipo cuando estén disponibles. Centralizado aquí para swap rápido.
export const photos = {
    hero: {
        src: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=900&q=80&auto=format&fit=crop",
        alt: "Sesión de fisioterapia con un profesional aplicando terapia manual",
        width: 900,
        height: 1100,
    },
    about: {
        src: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=900&q=80&auto=format&fit=crop",
        alt: "Interior luminoso de la clínica de fisioterapia",
        width: 900,
        height: 1080,
    },
};

export const contactInfo = {
    address: "Calle de Goya, 47 · 28001 Madrid",
    addressUrl: "https://maps.google.com/?q=Calle+de+Goya+47+Madrid",
    mapEmbed: "https://www.google.com/maps?q=Calle+de+Goya+47+Madrid&output=embed",
    phone: "+34 910 000 000",
    phoneTel: "+34910000000",
    email: "hola@globalfisio.es",
    whatsapp: "https://wa.me/34910000000",
    hours: ["Lun – Vie · 09:00 – 21:00", "Sábado · 10:00 – 14:00"],
    social: {
        instagram: "https://instagram.com",
        facebook: "https://facebook.com",
        whatsapp: "https://wa.me/34910000000",
        linkedin: "https://linkedin.com",
    },
};
