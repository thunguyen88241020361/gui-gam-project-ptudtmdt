import { Eye, EyeOff, FolderTree, Pencil, Plus, Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/layout/FilterBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pill } from "@/components/ui/Pill";
import { ConfirmAction, QuickAction, type ConfirmField } from "@/components/form/ActionForm";
import { deleteCategoryAction, saveCategoryAction, toggleCategoryAction } from "@/app/actions/admin";

export const metadata = { title: "Quản lý loại dịch vụ" };

function categoryFields(c?: { name: string; slug: string; description: string | null; iconUrl: string | null; sortOrder: number }): ConfirmField[] {
  return [
    { name: "name", label: "Tên loại dịch vụ", required: true, defaultValue: c?.name ?? "" },
    { name: "slug", label: "Đường dẫn (không dấu)", defaultValue: c?.slug ?? "", hint: "Để trống để tạo tự động từ tên", placeholder: "cham-soc-tai-nha" },
    { name: "description", label: "Mô tả", as: "textarea", defaultValue: c?.description ?? "" },
    { name: "iconUrl", label: "Biểu tượng (đường dẫn ảnh)", defaultValue: c?.iconUrl ?? "", placeholder: "https://…" },
    { name: "sortOrder", label: "Thứ tự hiển thị", type: "number", defaultValue: c?.sortOrder ?? 0, hint: "Số nhỏ hiện trước" },
  ];
}

export default async function AdminCategoriesPage() {
  await requireRole("ADMIN", "/admin/loai-dich-vu");
  const categories = await prisma.serviceCategory.findMany({
    include: { _count: { select: { services: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  const activeServices = await prisma.service.groupBy({ by: ["categoryId"], where: { status: "ACTIVE" }, _count: { _all: true } });
  const activeById = new Map(activeServices.map((s) => [s.categoryId, s._count._all]));

  return (
    <div>
      <PageHeader
        title="Quản lý loại dịch vụ"
        description="Loại dịch vụ dùng để lọc ở trang tìm kiếm và để đối tác phân loại gói. Loại đã có gói chỉ ẩn được, không xóa."
        actions={
          <ConfirmAction
            action={saveCategoryAction}
            hidden={{}}
            label="Thêm loại dịch vụ"
            icon={<Plus className="h-5 w-5" aria-hidden />}
            variant="primary"
            title="Thêm loại dịch vụ"
            fields={categoryFields()}
            confirmLabel="Thêm"
            size="md"
          />
        }
      />
      {categories.length === 0 ? (
        <EmptyState icon={FolderTree} title="Chưa có loại dịch vụ" />
      ) : (
        <DataTable head={["Thứ tự", "Loại dịch vụ", "Số gói", "Trạng thái", ""]} minWidth={820}>
          {categories.map((c) => (
            <tr key={c.id} className={c.isActive ? "" : "bg-slate-50"}>
              <td className="w-20 text-center font-semibold text-slate-700">{c.sortOrder}</td>
              <td>
                <div className="font-semibold text-slate-900">{c.name}</div>
                <div className="text-[13px] text-slate-500">/{c.slug}</div>
                {c.description && <div className="mt-0.5 line-clamp-2 max-w-xl text-sm text-slate-600">{c.description}</div>}
              </td>
              <td className="whitespace-nowrap">
                {activeById.get(c.id) ?? 0} đang bán
                <div className="text-[13px] text-slate-500">{c._count.services} tổng</div>
              </td>
              <td>{c.isActive ? <Pill tone="green">Đang hiện</Pill> : <Pill tone="slate">Đang ẩn</Pill>}</td>
              <td>
                <div className="flex flex-wrap justify-end gap-2">
                  <ConfirmAction
                    action={saveCategoryAction}
                    hidden={{ id: c.id }}
                    label="Sửa"
                    icon={<Pencil className="h-4 w-4" aria-hidden />}
                    variant="secondary"
                    title={`Sửa "${c.name}"`}
                    fields={categoryFields(c)}
                    confirmLabel="Lưu"
                    size="md"
                  />
                  <QuickAction action={toggleCategoryAction} hidden={{ id: c.id }}>
                    {c.isActive ? (
                      <>
                        <EyeOff className="h-4 w-4" aria-hidden /> Ẩn
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" aria-hidden /> Hiện
                      </>
                    )}
                  </QuickAction>
                  {c._count.services === 0 && (
                    <ConfirmAction
                      action={deleteCategoryAction}
                      hidden={{ id: c.id }}
                      label="Xóa"
                      icon={<Trash2 className="h-4 w-4" aria-hidden />}
                      variant="danger"
                      title={`Xóa "${c.name}"?`}
                      description={<p>Loại dịch vụ chưa có gói nào nên xóa được. Thao tác này không hoàn tác được.</p>}
                      confirmLabel="Xóa"
                      confirmVariant="dangerSolid"
                    />
                  )}
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
