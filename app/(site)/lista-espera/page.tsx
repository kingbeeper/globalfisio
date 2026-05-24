import type { Metadata } from "next";
import WaitlistForm from "@/components/WaitlistForm";

export const metadata: Metadata = {
    title: "Lista de espera · GlobalFisio",
    description:
        "¿No encuentras hueco para tu cita? Apúntate a la lista de espera de GlobalFisio y te avisaremos en cuanto se libere una sesión que encaje contigo.",
    alternates: { canonical: "/lista-espera" },
};

export default function WaitlistPage() {
    return (
        <main>
            <section className="relative overflow-hidden bg-night-900 text-white pt-16 pb-24 md:pt-24 md:pb-32">
                <div
                    aria-hidden="true"
                    className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full blur-3xl opacity-25"
                    style={{ background: "radial-gradient(circle, #c4f54a, transparent 60%)" }}
                />
                <div className="container-page relative grid gap-12 md:grid-cols-[0.95fr_1.05fr] items-start">
                    <div className="pt-4">
                        <span className="eyebrow-sport">Lista de espera</span>
                        <h1 className="headline text-4xl md:text-6xl uppercase">
                            ¿No hay hueco? <br />
                            <span className="text-accent-500">Te avisamos.</span>
                        </h1>
                        <p className="mt-6 text-white/75 text-[1.05rem] max-w-md">
                            Si quieres adelantar tu cita y tienes flexibilidad de fechas, apúntate a la
                            lista. Cuando se libere una sesión del servicio que necesitas y encaje en
                            tu rango, te avisamos por email para que confirmes.
                        </p>
                        <ul className="grid gap-3 mt-8">
                            <li className="bg-night-800 border border-white/10 px-4 py-3 text-[0.95rem] text-white/75">
                                <strong className="text-white">Atendemos por orden de llegada.</strong>{" "}
                                Confirma rápido cuando te avisemos, los huecos vuelan.
                            </li>
                            <li className="bg-night-800 border border-white/10 px-4 py-3 text-[0.95rem] text-white/75">
                                Puedes <strong className="text-white">limitar el rango de fechas</strong> en
                                las que te interesa el hueco.
                            </li>
                            <li className="bg-night-800 border border-white/10 px-4 py-3 text-[0.95rem] text-white/75">
                                Si prefieres reservar directamente, vuelve al{" "}
                                <a href="/#booking" className="text-accent-500 hover:text-accent-400 underline-offset-2 hover:underline">
                                    formulario de reserva →
                                </a>
                            </li>
                        </ul>
                    </div>

                    <WaitlistForm />
                </div>
            </section>
        </main>
    );
}
