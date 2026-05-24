"use client";

import { useEffect, useState, useTransition } from "react";
import { acceptWaitlistProposalByToken, rejectWaitlistProposalByToken } from "@/lib/actions";

const dateFmt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
});

type Outcome =
    | { kind: "idle" }
    | { kind: "accepted"; scheduledFor: Date }
    | { kind: "rejected" }
    | { kind: "error"; message: string };

export default function ProposalActions({
    token,
    status,
    initialAction,
}: {
    token: string;
    status: string | null;
    initialAction: "accept" | "reject" | null;
}) {
    const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });
    const [pending, start] = useTransition();
    const alreadyAccepted = status === "ACCEPTED";
    const alreadyRejected = status === "REJECTED";

    async function doAccept() {
        const res = await acceptWaitlistProposalByToken(token);
        if (res?.ok) setOutcome({ kind: "accepted", scheduledFor: res.scheduledFor as Date });
        else setOutcome({ kind: "error", message: res?.error ?? "No se pudo procesar." });
    }
    async function doReject() {
        const res = await rejectWaitlistProposalByToken(token);
        if (res?.ok) setOutcome({ kind: "rejected" });
        else setOutcome({ kind: "error", message: res?.error ?? "No se pudo procesar." });
    }

    // Auto-fire the action if the email link contained ?action=accept or ?action=reject.
    useEffect(() => {
        if (!initialAction || outcome.kind !== "idle" || pending) return;
        if (alreadyAccepted || alreadyRejected) return;
        start(() => (initialAction === "accept" ? doAccept() : doReject()));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (alreadyAccepted || outcome.kind === "accepted") {
        const when = outcome.kind === "accepted" ? outcome.scheduledFor : null;
        return (
            <div className="bg-accent-500 text-night-900 p-6 text-center">
                <p className="headline text-xl md:text-2xl uppercase">Cita confirmada</p>
                <p className="mt-2 text-sm">
                    {when ? `Te esperamos el ${dateFmt.format(when)}.` : "Te esperamos en la clínica."}
                    {" "}Te enviaremos un recordatorio 24 h antes.
                </p>
            </div>
        );
    }

    if (alreadyRejected || outcome.kind === "rejected") {
        return (
            <div className="bg-night-800 border border-white/10 p-6 text-center">
                <p className="text-white">Anotado, te buscamos otra fecha.</p>
                <p className="mt-2 text-sm text-white/60">
                    Te contactaremos para proponerte otra opción. Si quieres acelerar, escríbenos a{" "}
                    <a href="mailto:hola@globalfisio.es" className="text-accent-500 underline">hola@globalfisio.es</a>.
                </p>
            </div>
        );
    }

    return (
        <div className="grid sm:grid-cols-2 gap-3">
            <button
                type="button"
                onClick={() => start(doAccept)}
                disabled={pending}
                className="btn btn-accent btn-lg w-full disabled:opacity-60"
            >
                {pending ? "Procesando…" : "Aceptar la cita"}
            </button>
            <button
                type="button"
                onClick={() => start(doReject)}
                disabled={pending}
                className="btn btn-outline-light btn-lg w-full disabled:opacity-60"
            >
                No me viene bien
            </button>
            {outcome.kind === "error" && (
                <p className="sm:col-span-2 text-sm text-red-300 text-center">{outcome.message}</p>
            )}
        </div>
    );
}
