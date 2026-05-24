import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;

export function CheckIcon(props: Props) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M9 16.2l-3.5-3.5a1 1 0 0 1 1.4-1.4L9 13.4l7.1-7.1a1 1 0 1 1 1.4 1.4L9 16.2z" />
        </svg>
    );
}

export function MapPinIcon(props: Props) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M12 2a8 8 0 0 1 8 8c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 8-8Zm0 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
        </svg>
    );
}

export function PhoneIcon(props: Props) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M6.6 10.8c1.5 2.9 3.7 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1.1-.3 1.2.4 2.4.6 3.7.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A18 18 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.7.1.4 0 .8-.3 1.1l-2.2 2Z" />
        </svg>
    );
}

export function MailIcon(props: Props) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1.5 2L12 12l7.5-5h-15Zm15.5 1.6-7.4 4.9a1 1 0 0 1-1.2 0L4 8.6V17h16V8.6Z" />
        </svg>
    );
}

export function ClockIcon(props: Props) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm1 4h-2v7l5.3 3.2 1-1.7L13 12.5V6Z" />
        </svg>
    );
}

export function InstagramIcon(props: Props) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM17.5 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z" />
        </svg>
    );
}

export function FacebookIcon(props: Props) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M13 22v-8h3l1-4h-4V7.5c0-1.1.4-2 2-2h2V2h-3a5 5 0 0 0-5 5v3H6v4h3v8h4Z" />
        </svg>
    );
}

export function WhatsAppIcon(props: Props) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.5A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5 0-1.1.1-3.5-.8a12 12 0 0 1-5.7-5.2c-.3-.5-.9-1.4-.9-2.7 0-1.3.7-1.9 1-2.2.2-.3.5-.3.7-.3h.5c.2 0 .4-.1.7.5l.9 2c.1.2 0 .4-.1.6l-.3.4c-.2.2-.4.5-.2.8.2.3.9 1.4 2 2.4 1.3 1.2 2.4 1.5 2.7 1.7.2.1.5.1.6 0l1-1.2c.2-.2.4-.2.6-.1l2 .9c.2.1.4.2.5.3 0 .2 0 1-.2 1.7Z" />
        </svg>
    );
}

export function LinkedInIcon(props: Props) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <path d="M5 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3 9h4v12H3V9Zm6 0h4v1.7c.6-1 2-1.9 3.8-1.9 4 0 4.2 2.8 4.2 5.7V21h-4v-5.6c0-1.3 0-3-1.8-3s-2 1.4-2 2.9V21H9V9Z" />
        </svg>
    );
}

export function LogoMark({
    primary = "#4A90C2",
    accent = "#7FCAA8",
    className,
}: { primary?: string; accent?: string; className?: string }) {
    return (
        <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
            <circle cx="20" cy="20" r="18" fill={primary} />
            <path d="M12 22 Q20 10 28 22 Q20 32 12 22 Z" fill={accent} />
        </svg>
    );
}
