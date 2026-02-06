"use client";

import { useState } from "react";
import Image from "next/image";

interface FAQItem {
    question: string;
    answer: string;
}

interface FAQSectionProps {
    faqData: FAQItem[];
}

export default function FAQSection({ faqData }: FAQSectionProps) {
    const [openIndex, setOpenIndex] = useState<number[]>([]);

    const toggleDropdown = (index: number) => {
        setOpenIndex((prev) =>
            prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
        );
    };

    return (
        <section className="w-full py-[3rem] relative text-accent ">
            <div className="w-full justify-center flex md:py-[3.5rem] py-[1rem]">
                <div className="w-[80%]">
                    <div className="grid md:grid-cols-2 text-[.8rem]">
                        <div className="space-y-[2rem]">
                            <div className="w-full md:justify-left justify-center flex md:justify-start">
                                <div className="w-[50%] bg-white text-[.8rem] border-[1px] rounded-full py-[.5rem] px-[1rem] text-accent text-center">
                                    FAQ
                                </div>
                            </div>
                            <div>
                                <h2 className="md:text-[1.8rem] text-[1.3rem] text-accent tracking-tighter font-medium md:text-left text-center">
                                    Hal Yang Sering Ditanyakan
                                </h2>
                                <p className="md:text-left text-center md:py-0 py-[1rem]">
                                    Temukan Jawaban Dari Pertanyaan-pertanyaanmu
                                </p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 gap-[1rem] mt-[2rem] md:mt-0">
                            {faqData.map((item, index) => {
                                const isOpen = openIndex.includes(index);
                                return (
                                    <div
                                        key={index}
                                        className="transition-all duration-300 rounded-[20px] shadow-md overflow-hidden border border-[#D7D7D7] bg-gradient-to-tl from-gray-100 to-white"
                                    >
                                        {/* Header */}
                                        <div
                                            onClick={() => toggleDropdown(index)}
                                            className="flex justify-between items-center px-[2rem] py-[1rem] cursor-pointer bg-transparent"
                                        >
                                            <p className="font-medium">{item.question}</p>
                                            <Image
                                                src="/landing-page/plus-faq.png"
                                                alt="Toggle Icon"
                                                width={24}
                                                height={24}
                                                className={`w-[1.5rem] transition-transform duration-300 ${isOpen ? "rotate-45" : "rotate-0"
                                                    }`}
                                                loading="lazy"
                                            />
                                        </div>

                                        {/* Content */}
                                        <div
                                            className={`transition-all duration-300 bg-transparent px-[2rem] md:text-sm text-[.8rem] text-gray-600 overflow-hidden ${isOpen ? "max-h-[200px] py-[1rem]" : "max-h-0 py-0"
                                                }`}
                                        >
                                            {item.answer}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
