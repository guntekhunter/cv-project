import { getAllArticles } from "../fetch/get/fetch";
import ArticleItemList from "../component/article/ArticleListItem";

export const dynamic = "force-dynamic";

export default async function Page() {
  let articles = [];
  try {
    const res = await getAllArticles("agung");
    articles = res?.data?.data || [];
  } catch (error) {
    console.log(error);
  }

  return (
    <div className="w-full flex justify-center md:py-[7rem] py-[5rem]">
      <div className="w-[80%]">
        {articles !== null &&
          Object.keys(articles).map((article: any) => (
            <ArticleItemList
              category={article}
              articles={articles[article]}
              key={article}
            />
          ))}
      </div>
    </div>
  );
}
