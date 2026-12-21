import { SearchX } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "Không tìm thấy trang" };

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="container-page flex flex-1 flex-col items-center justify-center py-20 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-100">
          <SearchX className="h-10 w-10 text-blue-600" aria-hidden />
        </div>
        <p className="mt-6 text-5xl font-bold text-blue-600">404</p>
        <h1 className="h1 mt-2">Không tìm thấy trang</h1>
        <p className="mt-3 max-w-md text-slate-600">
          Trang bạn tìm có thể đã được đổi địa chỉ hoặc không còn tồn tại. Bạn thử quay về trang chủ hoặc tìm dịch vụ khác nhé.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/tim-kiem" variant="secondary">
            Tìm dịch vụ
          </ButtonLink>
          <ButtonLink href="/">Về trang chủ</ButtonLink>
        </div>
      </main>
      <Footer />
    </div>
  );
}
