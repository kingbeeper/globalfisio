import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notifyClientReminder24h } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// GET /api/cron/reminders
//
// Sends a 24h reminder email for every CONFIRMED appointment whose
// `preferredDate` falls in a 23h–25h window from "now" and that hasn't been
// reminded yet (`reminderSentAt` IS NULL).
//
// Triggered hourly by Vercel Cron (see vercel.json). Protected by a shared
// secret: Vercel automatically attaches `Authorization: Bearer <CRON_SECRET>`
// to scheduled invocations.
export async function GET(req: Request) {
    const expected = process.env.CRON_SECRET;
    if (expected) {
        const header = req.headers.get("authorization") ?? "";
        if (header !== `Bearer ${expected}`) {
            return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
        }
    }

    const now = new Date();
    const windowStart = new Date(now.getTime() + 23 * 60 * 60 * 1000);
    const windowEnd = new Date(now.getTime() + 25 * 60 * 60 * 1000);

    const due = await prisma.appointment.findMany({
        where: {
            status: "CONFIRMED",
            reminderSentAt: null,
            preferredDate: { gte: windowStart, lte: windowEnd },
        },
    });

    const results = await Promise.allSettled(
        due.map(async appt => {
            await notifyClientReminder24h(appt);
            await prisma.appointment.update({
                where: { id: appt.id },
                data: { reminderSentAt: new Date() },
            });
            return appt.id;
        })
    );

    const sent = results.filter(r => r.status === "fulfilled").length;
    const failed = results.length - sent;

    return NextResponse.json({
        ok: true,
        scanned: due.length,
        sent,
        failed,
        windowStart: windowStart.toISOString(),
        windowEnd: windowEnd.toISOString(),
    });
}
