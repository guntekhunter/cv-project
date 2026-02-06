"use client";

import Image from "next/image";
import Button from "../buttons/Button";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AOS from "aos";
import "aos/dist/aos.css";

export default function HeroSection() {
    const route = useRouter();
    const [loading, setLoading] = useState(false);
    const [activeButton, setActiveButton] = useState<string | null>(null);

    useEffect(() => {
        AOS.init({
            duration: 900,
            once: true,
            easing: "ease-out-back",
        });
    }, []);

    const selectTemplate = (buttonId: string) => {
        localStorage.setItem("clicked", "baru");
        if (typeof window !== "undefined") {
            (window as any).dataLayer = (window as any).dataLayer || [];
            (window as any).dataLayer.push({
                event: "select_template_from_landing_page",
                button_name: "Go To Template From landing page",
                page_path: window.location.pathname,
            });
        }
        localStorage.setItem("is_new", "false");
        setActiveButton(buttonId);
        setLoading(true);
        route.push("/pilih-template");
    };

    const updateCv = (buttonId: string) => {
        localStorage.setItem("clicked", "ai");
        if (typeof window !== "undefined") {
            (window as any).dataLayer = (window as any).dataLayer || [];
            (window as any).dataLayer.push({
                event: "update_cv_from_landing_page",
                button_name: "Go To Template From landing page",
                page_path: window.location.pathname,
            });
        }
        localStorage.setItem("is_new", "false");
        setActiveButton(buttonId);
        setLoading(true);
        route.push("/pilih-template");
    };

    return (
        <section className="w-full relative bg-white rounded-md md:py-[7rem] py-[2rem] overflow-hidden">
            {/* Green Radial Bottom Left */}
            <div className="absolute h-full w-full z-[0] bottom-0 left-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(21,197,120,0.5)_0%,_rgba(31,197,120,0)_80%)] opacity-40 pointer-events-none" />

            {/* Stars */}
            <div className="absolute inset-0 z-[0]">
                {/* Left star */}
                <Image
                    src="/stars.png"
                    alt="star"
                    width={40}
                    height={40}
                    data-aos="zoom-in"
                    className="absolute md:top-[20%] top-[30%] left-[20%] md:w-[2.3rem] w-[1.5rem] md:flex hidden"
                    loading="lazy"
                />
                {/* Center star */}
                <Image
                    src="/star.png"
                    alt="star"
                    width={40}
                    height={40}
                    data-aos="zoom-in"
                    className="absolute md:top-[19%] top-[30%] md:left-1/2 left-[30%] -translate-x-1/2 w-[2rem] md:rotate-45"
                    loading="lazy"
                />
                <Image
                    src="/star.png"
                    alt="star"
                    width={30}
                    height={30}
                    data-aos="zoom-in"
                    className="absolute md:top-[19%] top-[18%] left-[90%] -translate-x-1/2 w-[1.3rem] rotate-45 md:hidden flex"
                    loading="lazy"
                />
                {/* Right star */}
                <Image
                    src="/stars.png"
                    alt="star"
                    width={40}
                    height={40}
                    data-aos="zoom-in"
                    className="absolute md:top-[25%] top-[30%] md:right-[10%] right-[5%] w-[1.9rem] md:w-[2.3rem] md:flex hidden"
                    loading="lazy"
                />
            </div>

            {/* Yellow Radial Bottom Right */}
            <div className="absolute h-full w-full z-[0] bottom-0 right-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(255,255,0,0.4)_0%,_rgba(255,255,0,0)_80%)] opacity-40 pointer-events-none" />

            {/* Content (in front of everything) */}
            <div className="relative z-[10]">
                <div className="flex justify-center">
                    <div className="flex items-center justify-center">
                        <div className="text-center space-y-[1rem] mt-[6rem] md:mt-0">
                            <div>
                                <div
                                    className="w-full flex justify-center"
                                    data-aos="fade-up"
                                    data-aos-delay="200"
                                >
                                    <h1 className="tracking-tighter font-sans md:text-[3.5rem] text-[30px] font-normal leading-[1.3] text-accent text-xl md:leading-[1.2] md:w-full w-[80%] text-center md:pt-[2rem]">
                                        Buat CV Profesional Gratis
                                        <br />
                                        dalam 5 Menit
                                    </h1>
                                </div>
                                <div
                                    className="w-full justify-center flex"
                                    data-aos="fade-up"
                                    data-aos-delay="400"
                                >
                                    <p className="md:text-[.8rem] text-[.6rem] py-[.5rem] px-[1rem] text-accent text-center w-[70%]">
                                        Tanpa ribet, tanpa biaya, dan langsung siap kirim ke
                                        perusahaan impianmu.
                                    </p>
                                </div>
                            </div>
                            <div className="w-full flex justify-center">
                                <div
                                    className="md:w-full w-[70%] flex space-x-[1rem]"
                                    data-aos="fade-up"
                                    data-aos-delay="200"
                                >
                                    <Button
                                        className="font-medium md:px-[5rem] md:py-[.6rem] bg-[#FFE331] md:w-[50%] w-[60%] py-0 px-0 border border-accent"
                                        loading={activeButton === "hero"}
                                        disabled={!!activeButton}
                                        onClick={() => selectTemplate("hero")}
                                    >
                                        Buat CV Gratis
                                    </Button>
                                    <Button
                                        className="font-medium md:px-[5rem] md:py-[.6rem] bg-white md:w-[50%] w-[60%] py-0 px-0 border border-accent"
                                        loading={activeButton === "update"}
                                        disabled={!!activeButton}
                                        onClick={() => updateCv("update")}
                                    >
                                        Update CV
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Hero Image */}
                <div className="w-full flex justify-center md:py-[1rem] mt-[1rem]">
                    <div className="w-[80%] bg-white md:p-[2rem] p-[1rem] rounded-[20px] border-[#E9E9E9] border-[1px] relative z-[10]">
                        <Image
                            src="/hero.png"
                            alt="BuatCV.id Hero"
                            width={800}
                            height={500}
                            className="w-full"
                            priority
                            sizes="(max-width: 768px) 80vw, 800px"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
