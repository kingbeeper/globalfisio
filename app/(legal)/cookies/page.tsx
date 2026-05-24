import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Política de cookies · GlobalFisio",
    description:
        "Política de cookies de GlobalFisio: qué cookies usamos, para qué sirven y cómo gestionarlas.",
    robots: { index: true, follow: true },
};

export default function CookiesPage() {
    return (
        <>
            <h1>Política de cookies</h1>
            <p className="meta">Última actualización: 23 de mayo de 2026</p>

            <div className="notice">
                <strong>Aviso al implantador:</strong> esta plantilla refleja la configuración actual
                (sin analítica ni publicidad). Si en el futuro integras Google Analytics, píxel de
                Meta o similares, añade aquí cada herramienta con su proveedor, finalidad y duración.
            </div>

            <h2>1. ¿Qué es una cookie?</h2>
            <p>
                Una cookie es un pequeño fichero de texto que un sitio web guarda en tu dispositivo
                cuando lo visitas. Permite reconocer al navegador entre páginas y recordar preferencias,
                sesiones o estadísticas de uso.
            </p>

            <h2>2. Tipos de cookies que utilizamos</h2>

            <h3>Cookies técnicas (siempre activas)</h3>
            <p>Necesarias para el funcionamiento del sitio. No requieren tu consentimiento.</p>
            <ul>
                <li>
                    <strong>authjs.csrf-token / authjs.callback-url</strong> — sesión y protección
                    frente a falsificación de petición en el panel de administración. Caducan al
                    cerrar la sesión.
                </li>
                <li>
                    <strong>globalfisio_cookie_consent_v1</strong> — guarda en tu navegador la
                    elección que has hecho en el banner de cookies. Almacenamiento local (no se envía
                    al servidor). Persiste hasta que la borres manualmente.
                </li>
            </ul>

            <h3>Cookies analíticas (requieren consentimiento)</h3>
            <p>
                Actualmente <strong>no usamos cookies analíticas</strong>. Si en el futuro las
                incorporamos, este apartado se actualizará y se te pedirá consentimiento de nuevo a
                través del banner.
            </p>

            <h3>Cookies publicitarias</h3>
            <p>No utilizamos cookies publicitarias ni compartimos datos con redes de anuncios.</p>

            <h2>3. Gestión y revocación del consentimiento</h2>
            <p>
                Puedes aceptar o rechazar las cookies no esenciales mediante el banner que aparece la
                primera vez que entras. Si quieres modificar tu elección, borra la cookie/almacenamiento
                <code className="bg-cream px-1.5 py-0.5 rounded">globalfisio_cookie_consent_v1</code> de
                tu navegador y vuelve a cargar la página.
            </p>
            <p>
                Además, todos los navegadores modernos permiten configurar el bloqueo o eliminación
                de cookies desde sus ajustes. Consulta la documentación de{" "}
                <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer">
                    Chrome
                </a>
                ,{" "}
                <a href="https://support.mozilla.org/es/kb/cookies-informacion-que-los-sitios-web-guardan-en" target="_blank" rel="noopener noreferrer">
                    Firefox
                </a>
                {" "}o{" "}
                <a href="https://support.apple.com/es-es/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer">
                    Safari
                </a>
                .
            </p>

            <h2>4. Más información</h2>
            <p>
                Si quieres saber cómo tratamos los datos personales recogidos a través del sitio,
                consulta nuestra{" "}
                <a href="/privacidad">política de privacidad</a>.
            </p>
        </>
    );
}
