import { PageBand } from "@/components/ui/PageBand";

// Bài viết cẩm nang (thành viên khác làm). Khung bài viết tối đa 760px.
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <>
      <PageBand title="Cẩm nang chăm sóc" crumbs={[{ label: "Cẩm nang", href: "/cam-nang" }, { label: slug }]} />
      <article className="container-page py-10">
        <div className="max-w-prose text-base leading-relaxed">Nội dung bài viết đang được cập nhật.</div>
      </article>
    </>
  );
}
