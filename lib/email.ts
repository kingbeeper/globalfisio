import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.RESEND_FROM ?? "GlobalFisio <reservas@globalfisio.es>";
const adminTo = process.env.ADMIN_NOTIFY_EMAIL ?? "hola@globalfisio.es";

const resend = apiKey ? new Resend(apiKey) : null;

type Appointment = {
    id: string;
    name: string;
    email: string;
    phone: string;
    service: string;
    preferredDate: Date;
    message?: string | null;
    status: string;
};

function fmt(d: Date) {
    return new Intl.DateTimeFormat("es-ES", {
        dateStyle: "full",
        timeStyle: "short",
        timeZone: "Europe/Madrid",
    }).format(d);
}

async function send(opts: { to: string | string[]; subject: string; html: string }) {
    if (!resend) {
        console.log("[email:dev] (RESEND_API_KEY no definido)", opts.subject, "→", opts.to);
        return { ok: true, mocked: true };
    }
    try {
        await resend.emails.send({ from, ...opts });
        return { ok: true };
    } catch (err) {
        console.error("[email] error:", err);
        return { ok: false };
    }
}

function shell(title: string, body: string) {
    return `
    <div style="font-family:'Inter',Arial,sans-serif;color:#1f2d3d;background:#f4f8fb;padding:32px;">
        <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:32px;">
            <h1 style="margin:0 0 8px;font-size:20px;color:#2c6b96;">${title}</h1>
            ${body}
            <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;">
            <p style="font-size:12px;color:#8b97a5;margin:0;">GlobalFisio · Calle de Goya 47, Madrid</p>
        </div>
    </div>`;
}

export async function notifyClientNewRequest(a: Appointment) {
    return send({
        to: a.email,
        subject: "Hemos recibido tu solicitud de cita · GlobalFisio",
        html: shell(
            `Hola ${a.name.split(" ")[0]}, gracias por confiar en nosotros`,
            `
            <p>Hemos recibido tu solicitud para <strong>${a.service}</strong> el
            <strong>${fmt(a.preferredDate)}</strong>.</p>
            <p>En menos de 24 horas laborables te confirmaremos la cita por email o teléfono.</p>
            <p style="font-size:13px;color:#5a6b7d;">Si necesitas modificar algo, responde a este correo o llámanos al <a href="tel:+34910000000">+34 910 000 000</a>.</p>
            `
        ),
    });
}

export async function notifyClientStatusChange(a: Appointment) {
    const status = a.status;
    if (status === "CONFIRMED") {
        return send({
            to: a.email,
            subject: "Cita confirmada · GlobalFisio",
            html: shell(
                `Tu cita está confirmada`,
                `
                <p>Hola ${a.name.split(" ")[0]}, te esperamos el <strong>${fmt(a.preferredDate)}</strong> para tu sesión de <strong>${a.service}</strong>.</p>
                <p>Calle de Goya, 47 · 28001 Madrid. Llega 5 minutos antes.</p>
                `
            ),
        });
    }
    if (status === "CANCELLED") {
        return send({
            to: a.email,
            subject: "Cita cancelada · GlobalFisio",
            html: shell(
                `Tu cita ha sido cancelada`,
                `
                <p>Hola ${a.name.split(" ")[0]}, lamentamos comunicarte que la cita prevista para el <strong>${fmt(a.preferredDate)}</strong> ha sido cancelada.</p>
                <p>Si quieres reprogramarla, responde a este correo o llámanos.</p>
                `
            ),
        });
    }
    return { ok: true, skipped: true };
}

export async function notifyClientReminder24h(a: Appointment) {
    return send({
        to: a.email,
        subject: "Recordatorio: tu cita es mañana · GlobalFisio",
        html: shell(
            `Te esperamos mañana, ${a.name.split(" ")[0]}`,
            `
            <p>Solo un recordatorio de tu cita de <strong>${a.service}</strong>:</p>
            <p style="font-size:18px;margin:14px 0;"><strong>${fmt(a.preferredDate)}</strong></p>
            <p>Calle de Goya, 47 · 28001 Madrid. Te recomendamos llegar 5 minutos antes.</p>
            <p style="font-size:13px;color:#5a6b7d;">Si necesitas cambiar la cita, responde a este correo o llámanos al <a href="tel:+34910000000">+34 910 000 000</a> lo antes posible.</p>
            `
        ),
    });
}

type WaitlistNotice = {
    name: string;
    email: string;
    service: string;
};

export async function notifyWaitlistSlotAvailable(entry: WaitlistNotice, freedSlot: Date) {
    return send({
        to: entry.email,
        subject: `Se ha liberado un hueco para ${entry.service} · GlobalFisio`,
        html: shell(
            `Hola ${entry.name.split(" ")[0]}, hay un hueco disponible`,
            `
            <p>Se ha liberado una cita de <strong>${entry.service}</strong> para el <strong>${fmt(freedSlot)}</strong>.</p>
            <p>Si te encaja, responde a este correo o llámanos cuanto antes — atendemos por orden de llegada.</p>
            <p style="font-size:13px;color:#5a6b7d;">Si ya no necesitas la lista de espera, indícanoslo y te damos de baja.</p>
            `
        ),
    });
}

export async function notifyWaitlistProposal(opts: {
    to: string;
    customerName: string;
    service: string;
    proposedDate: Date;
    acceptUrl: string;
    rejectUrl: string;
}) {
    const subject = `Te proponemos una cita para ${opts.service} · GlobalFisio`;
    return send({
        to: opts.to,
        subject,
        html: shell(
            `Hola ${opts.customerName.split(" ")[0]}, te proponemos una cita`,
            `
            <p>Te hemos asignado un hueco para tu sesión de <strong>${opts.service}</strong>:</p>
            <p style="font-size:18px;margin:14px 0;"><strong>${fmt(opts.proposedDate)}</strong></p>
            <p>Confirma cuanto antes para asegurar el hueco — si tardas, podemos tener que ofrecérselo a otra persona en lista de espera.</p>
            <p style="margin:24px 0;">
                <a href="${opts.acceptUrl}" style="display:inline-block;padding:12px 22px;background:#0a1628;color:#c4f54a;border-radius:999px;text-decoration:none;font-weight:700;letter-spacing:0.5px;margin-right:8px;">Aceptar la cita</a>
                <a href="${opts.rejectUrl}" style="display:inline-block;padding:12px 22px;background:transparent;color:#5a6b7d;border:1px solid #d0d8e0;border-radius:999px;text-decoration:none;font-weight:600;">No me viene bien</a>
            </p>
            <p style="font-size:13px;color:#5a6b7d;">Si la fecha no te encaja, pulsa "No me viene bien" y nos pondremos en contacto para proponerte otra.</p>
            `
        ),
    });
}

export async function notifyClientInvoice(opts: {
    to: string;
    customerName: string;
    fullNumber: string;
    pdfBuffer: Buffer;
}) {
    const subject = `Factura ${opts.fullNumber} · GlobalFisio`;
    const html = shell(
        `Hola ${opts.customerName.split(" ")[0]}, aquí tienes tu factura`,
        `
        <p>Te adjuntamos la factura <strong>${opts.fullNumber}</strong> por los servicios prestados.</p>
        <p>Si necesitas cualquier modificación, responde a este correo y la rectificamos.</p>
        `
    );
    if (!resend) {
        console.log("[email:dev] (RESEND_API_KEY no definido)", subject, "→", opts.to, `(PDF ${opts.pdfBuffer.byteLength} bytes)`);
        return { ok: true, mocked: true };
    }
    try {
        await resend.emails.send({
            from,
            to: opts.to,
            subject,
            html,
            attachments: [
                {
                    filename: `factura-${opts.fullNumber.replace(/[\\/]/g, "-")}.pdf`,
                    content: opts.pdfBuffer,
                },
            ],
        });
        return { ok: true };
    } catch (err) {
        console.error("[email] invoice error:", err);
        return { ok: false };
    }
}

export async function notifyAdminNewRequest(a: Appointment) {
    return send({
        to: adminTo,
        subject: `Nueva solicitud de cita — ${a.name} (${a.service})`,
        html: shell(
            `Nueva solicitud de cita`,
            `
            <p><strong>${a.name}</strong> ha solicitado una cita.</p>
            <ul style="padding-left:18px;color:#5a6b7d;">
                <li>Servicio: <strong>${a.service}</strong></li>
                <li>Fecha preferida: <strong>${fmt(a.preferredDate)}</strong></li>
                <li>Email: <a href="mailto:${a.email}">${a.email}</a></li>
                <li>Teléfono: <a href="tel:${a.phone}">${a.phone}</a></li>
                ${a.message ? `<li>Mensaje: ${a.message}</li>` : ""}
            </ul>
            <p><a href="${process.env.AUTH_URL ?? "http://localhost:3001"}/admin/citas/${a.id}" style="display:inline-block;padding:10px 18px;background:#4a90c2;color:#fff;border-radius:999px;text-decoration:none;font-weight:600;">Abrir en el panel</a></p>
            `
        ),
    });
}
