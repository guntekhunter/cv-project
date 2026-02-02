import Link from "next/link";
import type { ArcticleItem } from "@/types";
import Image from "next/image";

interface Props {
  category: string;
  articles: ArcticleItem[];
}

const ArticleItemList = ({ category, articles }: Props) => {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex-col gap-[3rem] font-poppins text-[.8rem] grid md:grid-cols-3">
        {articles.map((article) => (
          <Link
            className="rounded-md p-[2rem] space-y-[.5rem] bg-white cursor-pointer border border-[#d4d4d4]"
            key={article.id}
            href={`/${article.id}`}
          >
            <div className="w-full h-[150px] overflow-hidden rounded-md bg-neutral-100">
              {article.image ? (
                <Image
                  src={article.image.replace("/upload/", "/upload/w_400,c_fill,f_auto,q_auto/")}
                  alt={article.title}
                  width={400}
                  height={250}
                  className="w-full h-full object-cover object-top"
                  // unoptimized // removed to allow next.config settings to take over, but used cloudinary transform in src
                  priority={articles.indexOf(article) < 3}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-neutral-400">
                  No Image
                </div>
              )}
            </div>
            <div>
              <p
                className="text-neutral-900 hover:text-secondary transition duration-150 font-bold pb-[.3rem] "
              >
                {article.title}
              </p>
              <p className="text-[.7rem] opacity-30 ">{article.date}</p>
            </div>
            <p className="text-[.7rem]">{article.metadata}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ArticleItemList;
