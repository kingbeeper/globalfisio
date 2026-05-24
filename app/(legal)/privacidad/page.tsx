import type { Metadata } from "next";
import { contactInfo } from "@/lib/data";

export const metadata: Metadata = {
    title: "Política de privacidad · GlobalFisio",
    description:
        "Política de privacidad de GlobalFisio: qué datos tratamos, con qué finalidad y cómo ejercer tus derechos según el RGPD.",
    robots: { index: true, follow: true },
};

export default function PrivacidadPage() {
    return (
        <>
            <h1>Política de privacidad</h1>
            <p className="meta">Última actualización: 23 de mayo de 2026</p>

            <div className="notice">
                <strong>Aviso al implantador:</strong> este texto es una plantilla orientativa.
                Antes de publicar en producción, revísalo con un asesor legal especializado en RGPD
                y adáptalo a la operativa real de la clínica.
            </div>

            <h2>1. Responsable del tratamiento</h2>
            <p>
                <strong>Responsable:</strong> GlobalFisio (en adelante, &laquo;la Clínica&raquo;).<br />
                <strong>Dirección:</strong> {contactInfo.address}.<br />
                <strong>Email de contacto:</strong>{" "}
                <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>.<br />
                <strong>Teléfono:</strong>{" "}
                <a href={`tel:${contactInfo.phoneTel}`}>{contactInfo.phone}</a>.
            </p>

            <h2>2. Datos que tratamos</h2>
            <p>Recogemos y tratamos los siguientes datos personales, según la interacción que mantengas con nosotros:</p>
            <ul>
                <li>
                    <strong>Datos de contacto y reserva</strong> (nombre, email, teléfono, servicio solicitado, fecha
                    preferida, mensaje): facilitados por ti al rellenar el formulario de reserva o al contactarnos
                    por email/WhatsApp.
                </li>
                <li>
                    <strong>Datos clínicos</strong> (motivo de consulta, evolución, técnicas aplicadas): recogidos
                    por el fisioterapeuta durante las sesiones.
                </li>
                <li>
                    <strong>Datos de navegación</strong> (dirección IP, tipo de navegador, páginas visitadas):
                    recogidos por cookies técnicas y, si lo aceptas, analíticas.
                </li>
            </ul>

            <h2>3. Finalidades y base legal</h2>
            <ul>
                <li>
                    <strong>Gestión de citas y prestación del servicio sanitario</strong>: ejecución de contrato y
                    consentimiento. Base legal: art. 6.1.b y art. 9.2.h RGPD.
                </li>
                <li>
                    <strong>Comunicaciones operativas</strong> (confirmación, recordatorios, cambios de cita):
                    interés legítimo y ejecución de contrato.
                </li>
                <li>
                    <strong>Cumplimiento de obligaciones legales</strong> (facturación, conservación de historia
                    clínica): art. 6.1.c RGPD y normativa sanitaria aplicable.
                </li>
                <li>
                    <strong>Mejora del servicio</strong> mediante analítica web: solo con tu consentimiento
                    explícito a través del banner de cookies.
                </li>
            </ul>

            <h2>4. Conservación de los datos</h2>
            <p>
                Tus datos clínicos se conservan durante el tiempo exigido por la normativa sanitaria
                (mínimo 5 años desde el alta del proceso asistencial, Ley 41/2002).
                Los datos de facturación se conservan 6 años (Código de Comercio).
                Los datos de contacto sin relación clínica se conservan hasta que ejerzas tu derecho de supresión.
            </p>

            <h2>5. Destinatarios</h2>
            <p>
                No cedemos tus datos a terceros, salvo obligación legal o a proveedores que nos prestan
                servicios necesarios para el funcionamiento (alojamiento web, envío de emails transaccionales).
                Estos proveedores actúan como encargados del tratamiento bajo contrato.
            </p>

            <h2>6. Tus derechos</h2>
            <p>Puedes ejercer en cualquier momento los siguientes derechos:</p>
            <ul>
                <li>Acceso a los datos que tratamos sobre ti.</li>
                <li>Rectificación de datos inexactos.</li>
                <li>Supresión cuando ya no sean necesarios.</li>
                <li>Oposición y limitación del tratamiento.</li>
                <li>Portabilidad de tus datos en formato estructurado.</li>
                <li>
                    Reclamación ante la Agencia Española de Protección de Datos (
                    <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">www.aepd.es</a>).
                </li>
            </ul>
            <p>
                Para ejercer cualquiera de estos derechos, escríbenos a{" "}
                <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a> indicando el derecho que quieres
                ejercer y adjuntando copia de tu DNI o documento identificativo.
            </p>

            <h2>7. Medidas de seguridad</h2>
            <p>
                Aplicamos las medidas técnicas y organizativas exigidas por el RGPD para garantizar la
                confidencialidad e integridad de los datos: cifrado en tránsito (HTTPS), control de acceso
                al panel mediante autenticación, copias de seguridad periódicas y formación del personal.
            </p>
        </>
    );
}
