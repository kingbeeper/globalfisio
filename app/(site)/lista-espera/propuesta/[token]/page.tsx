import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ProposalActions from "@/components/ProposalActions";

export const metadata: Metadata = {
    title: "Tu propuesta de cita · GlobalFisio",
    robots: { index: false, follow: false },
};

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
});

export default async function ProposalPage({
    params,
    searchParams,
}: {
    params: Promise<{ token: string }>;
    searchParams: Promise<{ action?: string }>;
}) {
    const { token } = await params;
    const { action } = await searchParams;

    const entry = await prisma.waitlistEntry.findUnique({
        where: { proposalToken: token },
    });

    if (!entry) {
        return (
            <main className="min-h-screen bg-night-900 text-white flex items-center justify-center p-6">
                <div className="max-w-md text-center">
                    <span className="eyebrow-sport">Propuesta</span>
                    <h1 className="headline text-3xl md:text-4xl uppercase mb-4">Enlace no válido</h1>
                    <p className="text-white/70">
                        Esta propuesta ya no está disponible. Si crees que es un error, escríbenos a{" "}
                        <a href="mailto:hola@globalfisio.es" className="text-accent-500 underline">hola@globalfisio.es</a>.
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-night-900 text-white flex items-center justify-center p-6">
            <div className="max-w-xl w-full">
                <div className="text-center mb-8">
                    <span className="eyebrow-sport">Tu propuesta de cita</span>
                    <h1 className="headline text-3xl md:text-5xl uppercase">
                        Hola {entry.name.split(" ")[0]}, <br />
                        <span className="text-accent-500">esta es tu fecha.</span>
                    </h1>
                </div>

                <div className="bg-night-800 border border-white/10 p-8 mb-6">
                    <p className="text-xs uppercase tracking-[0.18em] text-accent-500 mb-2">Servicio</p>
                    <p className="text-2xl font-display font-bold mb-6">{entry.service}</p>

                    <p className="text-xs uppercase tracking-[0.18em] text-accent-500 mb-2">Fecha y hora</p>
                    <p className="headline text-xl md:text-2xl uppercase">
                        {entry.proposedDate ? dateFmt.format(entry.proposedDate) : "—"}
                    </p>
                    <p className="text-sm text-white/60 mt-3">Calle de Goya, 47 · 28001 Madrid</p>
                </div>

                <ProposalActions
                    token={token}
                    status={entry.proposalStatus}
                    initialAction={action === "accept" || action === "reject" ? action : null}
                />
            </div>
        </main>
    );
}
