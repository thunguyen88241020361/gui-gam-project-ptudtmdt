import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleCheck, Lightbulb, MessageCircleHeart } from "lucide-react";
import { PageBand } from "@/components/ui/PageBand";
import { ButtonLink } from "@/components/ui/Button";
import { StaticSections } from "@/components/ui/StaticSections";
import { articles } from "../bai-viet";

type Props = { params: Promise<{ slug: string }> };
const icons = [Lightbulb, CircleCheck, MessageCircleHeart];

export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

async function getArticle({ params }: Props) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();
  return article;
}

export async function generateMetadata(props: Props) {
  const article = await getArticle(props);
  return { title: article.title, description: article.text };
}

export default async function Page(props: Props) {
  const article = await getArticle(props);
  const items = article.sections.map(({ heading, body }, index) => ({
    id: `goi-y-${index + 1}`,
    title: heading,
    icon: icons[index] ?? Lightbulb,
    content: <p>{body}</p>,
  }));

  return (
    <>
      <PageBand title={article.title} crumbs={[{ label: "Cẩm nang", href: "/cam-nang" }, { label: article.title }]} />
      <div className="container-page py-10">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">
          <article className="max-w-[760px]">
            <p className="mb-6 text-base leading-relaxed">{article.text}</p>
            <StaticSections key={article.slug} items={items} openFirst />
            <Link href="/cam-nang" className="mt-4 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-blue-600 hover:underline">
              <ArrowLeft className="h-[18px] w-[18px]" aria-hidden />
              Quay lại cẩm nang
            </Link>
          </article>
          <nav aria-label="Bài viết khác" className="rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="title mb-2 px-3">Bài viết khác</h2>
            <ul className="divide-y divide-slate-200">
              {articles.filter(({ slug }) => slug !== article.slug).map(({ slug, title, icon: Icon }) => (
                <li key={slug}>
                  <Link href={`/cam-nang/${slug}`} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 font-medium hover:bg-blue-50 hover:text-blue-700">
                    <Icon className="h-5 w-5 shrink-0 text-blue-600" aria-hidden />
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <ButtonLink href="/" className="mt-8">
          Tìm dịch vụ chăm sóc phù hợp
        </ButtonLink>
      </div>
    </>
  );
}
