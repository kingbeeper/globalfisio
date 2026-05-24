"use client";

import { useEffect } from "react";

export default function RevealOnScroll() {
    useEffect(() => {
        const els = document.querySelectorAll<HTMLElement>(".reveal");
        if (!els.length) return;

        if (!("IntersectionObserver" in window)) {
            els.forEach(el => el.classList.add("is-visible"));
            return;
        }

        const io = new IntersectionObserver(
            entries => {
                for (const e of entries) {
                    if (e.isIntersecting) {
                        e.target.classList.add("is-visible");
                        io.unobserve(e.target);
                    }
                }
            },
            { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
        );

        els.forEach(el => io.observe(el));
        return () => io.disconnect();
    }, []);

    return null;
}
