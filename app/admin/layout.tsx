import { redirect } from "next/navigation";
import { auth } from "@/auth";
import Sidebar from "@/components/admin/Sidebar";
import MobileTopbar from "@/components/admin/MobileTopbar";

export const metadata = { title: "Panel · GlobalFisio" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const session = await auth();
    if (!session?.user) redirect("/login");

    const userName = session.user.name ?? "Administrador";
    const userEmail = session.user.email ?? "";

    return (
        <div className="min-h-screen bg-cream">
            <Sidebar userName={userName} userEmail={userEmail} />
            <MobileTopbar userName={userName} />
            <div className="md:pl-64">
                <div className="mx-auto max-w-[1280px] px-4 md:px-8 py-6 md:py-10">
                    {children}
                </div>
            </div>
        </div>
    );
}
