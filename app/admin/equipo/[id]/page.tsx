import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import TherapistForm from "@/components/admin/TherapistForm";

export default async function EditTherapistPage({
    params,
}: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const therapist = await prisma.therapist.findUnique({
        where: { id },
        include: {
            _count: { select: { appointments: true } },
        },
    });
    if (!therapist) notFound();

    return (
        <div className="grid gap-6 max-w-3xl">
            <header>
                <Link href="/admin/equipo" className="text-sm text-night-900 hover:underline">← Volver al equipo</Link>
                <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span
                            className="inline-flex items-center justify-center w-14 h-14 rounded-full text-white font-display font-bold text-xl"
                            style={{ background: therapist.color }}
                        >
                            {therapist.name.split(" ").map(p => p[0]).slice(0, 2).join("")}
                        </span>
                        <div>
                            <h1 className="headline text-base md:text-lg uppercase text-night-900">{therapist.name}</h1>
                            <p className="text-ink-500 text-sm">
                                {therapist._count.appointments} citas asignadas
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <TherapistForm
                initial={{
                    id: therapist.id,
                    name: therapist.name,
                    email: therapist.email ?? "",
                    color: therapist.color,
                    specialty: therapist.specialty ?? "",
                    bio: therapist.bio ?? "",
                    isActive: therapist.isActive,
                }}
            />
        </div>
    );
}
