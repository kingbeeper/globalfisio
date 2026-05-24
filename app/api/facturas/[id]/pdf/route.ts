import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { renderInvoicePdfBuffer } from "@/lib/pdf/render";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    try {
        const invoice = await prisma.invoice.findUnique({ where: { id }, select: { fullNumber: true } });
        if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });

        const buffer = await renderInvoicePdfBuffer(id);
        const safeName = invoice.fullNumber.replace(/[\\/]/g, "-");
        return new NextResponse(new Uint8Array(buffer), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `inline; filename="factura-${safeName}.pdf"`,
                "Cache-Control": "no-store",
            },
        });
    } catch (err) {
        console.error("[pdf] render error:", err);
        const message = err instanceof Error ? err.message : "PDF render failed";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
