import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/solid";
import { getArticleData, getSortedArticles } from "@/lib/article";
import Image from "next/image";
import { Metadata } from "next";

export async function generateStaticParams() {
  const articles = getSortedArticles();
  return articles.map((article) => ({
    slug: article.id,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const articleData = await getArticleData(slug);
  
  if (!articleData) {
    return {
      title: "Article Not Found",
      description: "The requested article could not be found.",
    };
  }

  return {
    title: articleData.title,
    description: articleData.metadata,
    openGraph: {
      title: articleData.title,
      description: articleData.metadata,
      images: [articleData.image],
    },
  };
}

export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const articleData = await getArticleData(slug);

  if (!articleData) return <div className="p-10">Article not found</div>;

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
        {/* <Image
          className="w-full rounded-md"
          src={articleData.image.replace("/upload/", "/upload/w_1000,c_fill,f_auto,q_auto/")}
          alt={articleData.title}
          width={1000}
          height={600}
          priority
        /> */}
        {/* <p className="text-[.7rem] md:text-[.8rem] text-gray-500 italic">
          {articleData.date}
        </p> */}
        <article
          className="prose prose-zinc prose-a:text-green-600 max-w-none text-[.7rem] md:text-[.8rem]"
          dangerouslySetInnerHTML={{ __html: articleData.constHtml }}
        />
      </div>
    </section>
  );
}
