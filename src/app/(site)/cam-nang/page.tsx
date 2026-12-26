import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { articles } from "./bai-viet";
import { PageBand } from "@/components/ui/PageBand";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = {
  title: "Cẩm nang chăm sóc người cao tuổi",
  description: "Những gợi ý thực tế để cùng người thân sắp xếp sinh hoạt và chăm sóc tại nhà.",
};

export default function Page() {
  return (
    <>
      <PageBand title={metadata.title} crumbs={[{ label: metadata.title }]} />
      <div className="container-page py-10">
        <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {articles.map(({ icon: Icon, title, text, slug }) => (
            <details key={slug} className="group">
              <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-3 px-4 py-3 text-base font-semibold text-slate-900 transition-colors hover:bg-blue-50 focus-visible:outline-offset-[-3px] group-open:text-blue-700 md:min-h-[76px] md:gap-4 md:px-6 md:text-[17px] [&::-webkit-details-marker]:hidden">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-open:bg-blue-600 group-open:text-white md:h-10 md:w-10">
                  <Icon className="h-[22px] w-[22px]" aria-hidden />
                </span>
                <span className="text-pretty">{title}</span>
                <ChevronDown className="ml-auto h-6 w-6 shrink-0 text-blue-600 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
              </summary>
              <div className="px-4 pb-5 md:pl-20 md:pr-16">
                <p className="max-w-[760px] text-base leading-relaxed text-slate-700">{text}</p>
                <Link
                  href={`/cam-nang/${slug}`}
                  aria-label={`Đọc tiếp bài ${title}`}
                  className="mt-1 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Đọc tiếp <ArrowRight className="h-[18px] w-[18px]" aria-hidden />
                </Link>
              </div>
            </details>
          ))}
        </div>
        <ButtonLink href="/" className="mt-8">
          Tìm dịch vụ chăm sóc phù hợp
        </ButtonLink>
      </div>
    </>
  );
}
