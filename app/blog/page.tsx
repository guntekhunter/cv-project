import { getAllArticles } from "../fetch/get/fetch";
import ArticleItemList from "../component/article/ArticleListItem";

export const revalidate = 3600; // revalidate every hour

export default async function Page() {
  let articles: any = null;
  try {
    const res = await getAllArticles("agung");
    articles = res?.data?.data || null;
  } catch (error) {
    console.log(error);
  }

  return (
    <div className="w-full flex justify-center md:py-[7rem] py-[5rem]">
      <div className="w-[80%] space-y-10">
        <h1 className="font-cormorantGaramond text-[3rem] text-center">Blog</h1>
        {articles !== null &&
          Object.keys(articles).map((category: any) => (
            <div key={category} className="space-y-5">
              <h2 className="font-cormorantGaramond text-[2rem] capitalize">{category}</h2>
              <ArticleItemList
                category={category}
                articles={articles[category]}
              />
            </div>
          ))}
      </div>
    </div>
  );
}
