"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "../buttons/Button";
import ArticleItemList from "../article/ArticleListItem";
import type { ArcticleItem } from "@/types";

interface ArticleSectionProps {
    articles: Record<string, ArcticleItem[]>;
}

export default function ArticleSection({ articles }: ArticleSectionProps) {
    const router = useRouter();
    const [activeButton, setActiveButton] = useState<string | null>(null);

    const goToBlog = (id: string) => {
        setActiveButton(id);
        router.push("/blog");
    };

    return (
        <section className="w-full py-[3rem] relative text-accent ">
            <div className="w-full justify-center flex md:py-[3.5rem] py-[1rem]">
                <div className="w-[80%] space-y-[3rem]">
                    {Object.keys(articles).map((category) => (
                        <ArticleItemList
                            category={category}
                            articles={articles[category]}
                            key={category}
                        />
                    ))}

                    <div className="w-full justify-center flex">
                        <Button
                            className="font-medium px-[5rem] py-[.6rem] bg-secondary"
                            loading={activeButton === "blog"}
                            disabled={!!activeButton}
                            onClick={() => goToBlog("blog")}
                        >
                            Lihat Semua Blog
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}
