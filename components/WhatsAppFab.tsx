import { contactInfo } from "@/lib/data";
import { WhatsAppIcon } from "./Icons";

export default function WhatsAppFab() {
    return (
        <a
            href={contactInfo.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contactar por WhatsApp"
            className="fixed right-4 sm:right-6 w-14 h-14 rounded-full flex items-center justify-center bg-[#25D366] shadow-[0_10px_25px_rgba(37,211,102,0.45)] z-40 transition hover:scale-110"
            style={{ bottom: "max(1rem, env(safe-area-inset-bottom, 0px))" }}
        >
            <WhatsAppIcon className="w-[30px] h-[30px] fill-white" />
        </a>
    );
}
