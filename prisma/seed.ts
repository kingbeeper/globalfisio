import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    const email = process.env.ADMIN_EMAIL ?? "admin@globalfisio.es";
    const password = process.env.ADMIN_PASSWORD ?? "Admin1234!";

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
            email,
            passwordHash,
            name: "Administrador",
            role: "ADMIN",
        },
    });

    console.log(`✓ Admin user ready: ${user.email}`);
    console.log(`  Password: ${password}`);
    console.log(`  (cambia ADMIN_EMAIL / ADMIN_PASSWORD en .env y vuelve a sembrar)`);

    // Demo therapists — only if none exist
    const therapistCount = await prisma.therapist.count();
    let martaId: string | undefined;
    let pabloId: string | undefined;
    if (therapistCount === 0) {
        const marta = await prisma.therapist.create({
            data: {
                name: "Marta López",
                email: "marta@globalfisio.es",
                color: "#4A90C2",
                specialty: "Fisioterapia deportiva · Punción seca",
                bio: "Más de 10 años tratando lesiones deportivas. Especialista en punción seca y readaptación al esfuerzo.",
                isActive: true,
            },
        });
        const pablo = await prisma.therapist.create({
            data: {
                name: "Pablo Ruiz",
                email: "pablo@globalfisio.es",
                color: "#7FCAA8",
                specialty: "Terapia manual · Osteopatía",
                bio: "Osteópata D.O. con foco en dolor crónico, cervicalgias y trastornos posturales.",
                isActive: true,
            },
        });
        martaId = marta.id;
        pabloId = pablo.id;
        console.log("✓ Demo therapists seeded (Marta López, Pablo Ruiz).");
    } else {
        const existing = await prisma.therapist.findMany({ take: 2, orderBy: { createdAt: "asc" } });
        martaId = existing[0]?.id;
        pabloId = existing[1]?.id;
    }

    // Demo appointments — only if none exist
    const count = await prisma.appointment.count();
    if (count === 0) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(10, 0, 0, 0);

        const inTwoDays = new Date();
        inTwoDays.setDate(inTwoDays.getDate() + 2);
        inTwoDays.setHours(17, 30, 0, 0);

        await prisma.appointment.createMany({
            data: [
                {
                    name: "Laura Martín",
                    email: "laura@example.com",
                    phone: "600111222",
                    service: "Terapia manual",
                    preferredDate: tomorrow,
                    message: "Dolor cervical desde hace 2 semanas.",
                    status: "PENDING",
                    therapistId: pabloId ?? null,
                },
                {
                    name: "Javier Romero",
                    email: "javier@example.com",
                    phone: "600333444",
                    service: "Rehabilitación",
                    preferredDate: inTwoDays,
                    status: "CONFIRMED",
                    therapistId: martaId ?? null,
                },
            ],
        });
        console.log("✓ Demo appointments seeded.");
    }

    // Demo waitlist entry — only if none exist
    const waitlistCount = await prisma.waitlistEntry.count();
    if (waitlistCount === 0) {
        const inAWeek = new Date();
        inAWeek.setDate(inAWeek.getDate() + 7);

        await prisma.waitlistEntry.create({
            data: {
                name: "Sara Núñez",
                email: "sara@example.com",
                phone: "600555666",
                service: "Rehabilitación",
                latestDate: inAWeek,
                notes: "Prefiero mañanas. Operada de rodilla hace 4 semanas.",
            },
        });
        console.log("✓ Demo waitlist entry seeded.");
    }
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
