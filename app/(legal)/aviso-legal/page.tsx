import type { Metadata } from "next";
import { contactInfo } from "@/lib/data";

export const metadata: Metadata = {
    title: "Aviso legal · GlobalFisio",
    description:
        "Aviso legal de GlobalFisio: titularidad, condiciones de uso del sitio y limitación de responsabilidad.",
    robots: { index: true, follow: true },
};

export default function AvisoLegalPage() {
    return (
        <>
            <h1>Aviso legal</h1>
            <p className="meta">Última actualización: 23 de mayo de 2026</p>

            <div className="notice">
                <strong>Aviso al implantador:</strong> rellena los datos reales del titular (denominación
                jurídica, NIF, registro mercantil si aplica) y revísalo con un asesor antes de publicar.
            </div>

            <h2>1. Identificación del titular</h2>
            <p>
                En cumplimiento de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la
                Información y Comercio Electrónico (LSSI-CE), se informa que el titular del sitio web es:
            </p>
            <ul>
                <li><strong>Denominación:</strong> GlobalFisio (pendiente de detallar forma jurídica y NIF).</li>
                <li><strong>Dirección:</strong> {contactInfo.address}.</li>
                <li><strong>Email:</strong> <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>.</li>
                <li><strong>Teléfono:</strong> <a href={`tel:${contactInfo.phoneTel}`}>{contactInfo.phone}</a>.</li>
                <li><strong>Número de colegiado / autorización sanitaria:</strong> pendiente de detallar.</li>
            </ul>

            <h2>2. Objeto del sitio</h2>
            <p>
                Este sitio tiene como finalidad informar sobre los servicios de fisioterapia ofrecidos
                por la Clínica y permitir a los usuarios solicitar cita previa. La información publicada
                tiene carácter divulgativo y en ningún caso sustituye una consulta presencial con un
                profesional sanitario.
            </p>

            <h2>3. Condiciones de uso</h2>
            <p>
                El acceso al sitio es gratuito y no requiere suscripción previa. El usuario se compromete a
                hacer un uso conforme a la legalidad vigente, a no realizar conductas que puedan dañar la
                imagen, intereses o derechos del titular o de terceros y a facilitar información veraz al
                rellenar formularios.
            </p>

            <h2>4. Propiedad intelectual</h2>
            <p>
                Todos los contenidos del sitio (textos, imágenes, logotipos, diseños) son propiedad del
                titular o se utilizan con licencia adecuada. Queda prohibida su reproducción total o parcial
                sin autorización expresa.
            </p>

            <h2>5. Limitación de responsabilidad</h2>
            <p>
                El titular declina cualquier responsabilidad por la información ofrecida con fines
                meramente divulgativos y recomienda contactar directamente con la Clínica para cualquier
                cuestión clínica concreta.
            </p>

            <h2>6. Legislación aplicable y jurisdicción</h2>
            <p>
                Las presentes condiciones se rigen por la legislación española. Para la resolución de
                cualquier controversia, las partes se someten a los Juzgados y Tribunales de Madrid,
                renunciando a cualquier otro fuero que pudiera corresponderles.
            </p>
        </>
    );
}
