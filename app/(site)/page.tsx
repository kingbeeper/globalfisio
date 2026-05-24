import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import About from "@/components/About";
import Services from "@/components/Services";
import Booking from "@/components/Booking";
import Testimonials from "@/components/Testimonials";
import Contact from "@/components/Contact";

export default function Home() {
    return (
        <main id="main">
            <Hero />
            <Marquee />
            <About />
            <Services />
            <Testimonials />
            <Booking />
            <Contact />
        </main>
    );
}
