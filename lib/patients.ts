import { prisma } from "@/lib/prisma";

export type PatientSummary = {
    email: string;
    name: string;
    phone: string;
    totalAppointments: number;
    completedCount: number;
    lastVisit: Date | null;
    nextAppointment: Date | null;
};

/**
 * Derive patient list by grouping appointments by email.
 * We use the most recent appointment as the canonical name/phone.
 */
export async function listPatients(query?: string): Promise<PatientSummary[]> {
    const where = query?.trim()
        ? {
              OR: [
                  { email: { contains: query.trim() } },
                  { name: { contains: query.trim() } },
                  { phone: { contains: query.trim() } },
              ],
          }
        : undefined;

    const appointments = await prisma.appointment.findMany({
        where,
        orderBy: { preferredDate: "desc" },
    });

    const byEmail = new Map<string, PatientSummary>();
    const now = new Date();

    for (const a of appointments) {
        const existing = byEmail.get(a.email);
        if (!existing) {
            byEmail.set(a.email, {
                email: a.email,
                name: a.name,
                phone: a.phone,
                totalAppointments: 1,
                completedCount: a.status === "COMPLETED" ? 1 : 0,
                lastVisit: a.preferredDate < now ? a.preferredDate : null,
                nextAppointment: a.preferredDate >= now ? a.preferredDate : null,
            });
        } else {
            existing.totalAppointments += 1;
            if (a.status === "COMPLETED") existing.completedCount += 1;
            if (a.preferredDate < now && (!existing.lastVisit || a.preferredDate > existing.lastVisit)) {
                existing.lastVisit = a.preferredDate;
            }
            if (a.preferredDate >= now && (!existing.nextAppointment || a.preferredDate < existing.nextAppointment)) {
                existing.nextAppointment = a.preferredDate;
            }
        }
    }

    return [...byEmail.values()].sort((a, b) => {
        const aDate = a.nextAppointment ?? a.lastVisit ?? new Date(0);
        const bDate = b.nextAppointment ?? b.lastVisit ?? new Date(0);
        return bDate.getTime() - aDate.getTime();
    });
}

export async function getPatientByEmail(email: string) {
    const appointments = await prisma.appointment.findMany({
        where: { email },
        orderBy: { preferredDate: "desc" },
        include: {
            therapist: { select: { name: true, color: true } },
            note: true,
        },
    });

    if (appointments.length === 0) return null;

    const latest = appointments[0];
    const tasks = await prisma.task.findMany({
        where: { patientEmail: email },
        orderBy: [{ completed: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    });

    const now = new Date();
    return {
        email,
        name: latest.name,
        phone: latest.phone,
        appointments,
        tasks,
        stats: {
            total: appointments.length,
            completed: appointments.filter(a => a.status === "COMPLETED").length,
            cancelled: appointments.filter(a => a.status === "CANCELLED").length,
            upcoming: appointments.filter(a => a.preferredDate >= now && a.status !== "CANCELLED").length,
        },
    };
}
