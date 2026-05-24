import Link from "next/link";
import TherapistForm from "@/components/admin/TherapistForm";

export default function NewTherapistPage() {
    return (
        <div className="grid gap-6 max-w-3xl">
            <header>
                <Link href="/admin/equipo" className="text-sm text-night-900 hover:underline">← Volver al equipo</Link>
                <h1 className="headline text-base md:text-lg uppercase text-night-900 mt-2">Nuevo fisioterapeuta</h1>
                <p className="text-ink-500 text-sm">
                    Añade un miembro del equipo para poder asignarle citas y verlas en el calendario.
                </p>
            </header>

            <TherapistForm
                initial={{
                    name: "",
                    email: "",
                    color: "#4A90C2",
                    specialty: "",
                    bio: "",
                    isActive: true,
                }}
            />
        </div>
    );
}
