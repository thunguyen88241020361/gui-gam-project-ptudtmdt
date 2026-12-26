import { ChevronDown, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { PageBand } from "@/components/ui/PageBand";
import { ButtonLink } from "@/components/ui/Button";

type Section = {
  id: string;
  icon: LucideIcon;
  title: string;
  label?: string;
  content: ReactNode;
};

export function StaticSections({ items, openFirst = false }: { items: Section[]; openFirst?: boolean }) {
  return (
    <div className="min-w-0 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {items.map(({ id, icon: Icon, title, content }, index) => (
        <details key={id} className="group" open={openFirst && index === 0}>
          <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-3 px-4 py-3 text-base font-semibold text-slate-900 transition-colors hover:bg-blue-50 focus-visible:outline-offset-[-3px] group-open:text-blue-700 md:min-h-[76px] md:gap-4 md:px-6 md:text-[17px] [&::-webkit-details-marker]:hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-open:bg-blue-600 group-open:text-white md:h-10 md:w-10">
              <Icon className="h-[22px] w-[22px]" aria-hidden />
            </span>
            <span className="min-w-0 text-pretty [overflow-wrap:anywhere]">{title}</span>
            <ChevronDown className="ml-auto h-6 w-6 shrink-0 text-blue-600 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
          </summary>
          {/* Liên kết mục lục trỏ vào phần bên trong để trình duyệt mở đúng mục. */}
          <div id={id} className="scroll-mt-44 px-4 pb-5 md:pl-20 md:pr-14">
            <div className="max-w-[760px] space-y-3 text-base leading-relaxed text-slate-700 [overflow-wrap:anywhere] [&_a]:font-semibold [&_a]:text-blue-700 [&_a]:underline [&_a]:underline-offset-4">
              {content}
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

export function StaticPage({ title, items, updated }: { title: string; items: Section[]; updated?: string }) {
  return (
    <div className="[&_h1]:text-balance">
      <PageBand title={title} crumbs={[{ label: title }]}>
        {updated && (
          <p className="mt-2 text-sm text-slate-600">
            Cập nhật lần cuối <time dateTime={updated}>{updated.split("-").reverse().join("/")}</time>
          </p>
        )}
      </PageBand>
      <div className="container-page py-10">
        <div className={updated ? "grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]" : undefined}>
          {updated && (
            <nav aria-label="Mục lục" className="hidden rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-24 lg:block">
              <h2 className="title mb-2 px-3">Mục lục</h2>
              <ul>
                {items.map(({ id, label, title }) => (
                  <li key={id}>
                    <a href={`#${id}`} className="flex min-h-11 items-center rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700">
                      {label ?? title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <StaticSections items={items} />
        </div>
        <ButtonLink href="/" className="mt-8">
          Tìm dịch vụ chăm sóc phù hợp
        </ButtonLink>
      </div>
    </div>
  );
}
