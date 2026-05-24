import Link from "next/link";
import { prisma } from "@/lib/prisma";
import AppointmentForm from "@/components/admin/AppointmentForm";

function nextHourLocal() {
    const d = new Date();
    d.setMinutes(0, 0, 0);
    d.setHours(d.getHours() + 1);
    // datetime-local format: YYYY-MM-DDTHH:mm
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default async function NewAppointmentPage() {
    const therapists = await prisma.therapist.findMany({
        where: { isActive: true },
        select: { id: true, name: true, color: true },
        orderBy: { name: "asc" },
    });

    return (
        <div className="grid gap-6 max-w-3xl">
            <header>
                <Link href="/admin/citas" className="text-sm text-night-900 hover:underline">← Volver al listado</Link>
                <h1 className="headline text-base md:text-lg uppercase text-night-900 mt-2">Nueva cita</h1>
                <p className="text-ink-500 text-sm">Crea una cita manualmente. El paciente recibirá un email si el estado es Confirmada.</p>
            </header>

            <AppointmentForm
                therapists={therapists}
                initial={{
                    name: "",
                    email: "",
                    phone: "",
                    service: "",
                    preferredDate: nextHourLocal(),
                    message: "",
                    status: "PENDING",
                    adminNotes: "",
                    therapistId: "",
                }}
            />
        </div>
    );
}
