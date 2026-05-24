import type { Config } from "@netlify/functions";

// Netlify Scheduled Function — runs hourly and pings our Next.js cron
// endpoint with the shared secret. Keeping the actual reminder logic inside
// /api/cron/reminders/route.ts means the logic is testable locally with
// `curl localhost:3001/api/cron/reminders` and lives next to the rest of
// the app code (Prisma client, email helpers).

export default async () => {
    const baseUrl = process.env.URL ?? process.env.AUTH_URL ?? "http://localhost:3001";
    const secret = process.env.CRON_SECRET;

    const res = await fetch(`${baseUrl}/api/cron/reminders`, {
        method: "GET",
        headers: secret ? { Authorization: `Bearer ${secret}` } : {},
    });
    const body = await res.text();
    console.log(`[cron-reminders] status=${res.status}`, body.slice(0, 200));

    return new Response(body, {
        status: res.status,
        headers: { "Content-Type": "application/json" },
    });
};

export const config: Config = {
    // Hourly, on the hour. Same window logic (23–25h) lives inside the route.
    schedule: "0 * * * *",
};
