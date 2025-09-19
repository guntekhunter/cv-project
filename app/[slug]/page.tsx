// app/[slug]/page.tsx
import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/solid";
import Image from "next/image";
import { getArticleData } from "@/lib/article"; // direct import

type ArticleData = Awaited<ReturnType<typeof getArticleData>>;

export default async function ArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const articleData: ArticleData | null = await getArticleData(params.slug);

  if (!articleData) {
    // You can also throw a 404 with notFound() from next/navigation
    return <div className="p-10">Article not found</div>;
  }

  return (
    <section className="w-full flex justify-center md:py-[7rem] py-[5rem] bg-white">
      <div className="md:w-[60%] w-[80%] flex flex-col gap-5">
        <div className="flex justify-between font-poppins">
          <Link
            href="/blog"
            className="flex flex-row gap-1 place-items-center hover:text-secondary duration-300"
          >
            <ArrowLeftIcon width={20} />
            <p>Kembali</p>
          </Link>
        </div>
        <h1 className="font-bold md:text-[2rem] text-[1.6rem]">
          {articleData.title}
        </h1>
        <Image
          className="w-full"
          src={articleData.image}
          alt=""
          width={500}
          height={500}
        />
        <p className="text-[.7rem] md:text-[.8rem] text-gray-500 italic">
          {articleData.date}
        </p>
        <article
          className="prose prose-zinc max-w-none text-[.7rem] md:text-[.8rem]"
          dangerouslySetInnerHTML={{ __html: articleData.constHtml }}
        />
      </div>
    </section>
  );
}
