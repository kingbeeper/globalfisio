import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFab from "@/components/WhatsAppFab";
import ChatWidget from "@/components/ChatWidget";
import RevealOnScroll from "@/components/RevealOnScroll";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <Header />
            {children}
            <Footer />
            <WhatsAppFab />
            <ChatWidget />
            <RevealOnScroll />
        </>
    );
}
