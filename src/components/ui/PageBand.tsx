import Link from "next/link";

/** Dải đầu trang (nền blue-50) có breadcrumb + tiêu đề 32px — dùng cho trang tĩnh và trang tài khoản */
export function PageBand({
  title,
  crumbs = [],
  children,
}: {
  title: string;
  crumbs?: { label: string; href?: string }[];
  children?: React.ReactNode;
}) {
  return (
    <section className="bg-blue-50 py-8 md:py-10">
      <div className="container-page">
        <nav aria-label="Đường dẫn" className="text-sm text-slate-500">
          <Link href="/" className="hover:text-blue-600">
            Trang chủ
          </Link>
          {crumbs.map((c) => (
            <span key={c.label}>
              {" / "}
              {c.href ? (
                <Link href={c.href} className="hover:text-blue-600">
                  {c.label}
                </Link>
              ) : (
                <span className="text-slate-700">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="h1 mt-1">{title}</h1>
        {children}
      </div>
    </section>
  );
}
