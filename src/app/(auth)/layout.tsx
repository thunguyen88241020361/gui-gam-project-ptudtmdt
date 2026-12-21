import { HeartHandshake, ShieldCheck, Star } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

/** Trang đăng nhập/đăng ký: bên trái dải gradient (desktop), bên phải form */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-white">
      <aside className="relative hidden w-[44%] flex-col justify-between bg-gradient-to-br from-blue-800 to-blue-500 p-12 text-white lg:flex">
        <Logo light />
        <div>
          <h2 className="text-[40px] font-bold leading-[52px]">Trao gửi yêu thương, gắn kết an tâm</h2>
          <p className="mt-4 max-w-md text-lg text-blue-100">
            Tìm, so sánh và đặt lịch dịch vụ chăm sóc người lớn tuổi tại nhà từ các đơn vị uy tín.
          </p>
          <ul className="mt-10 space-y-4 text-[15px]">
            <li className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6" aria-hidden /> Đơn vị được Gửi Gắm xét duyệt hồ sơ
            </li>
            <li className="flex items-center gap-3">
              <Star className="h-6 w-6" aria-hidden /> Đánh giá thật từ gia đình đã sử dụng
            </li>
            <li className="flex items-center gap-3">
              <HeartHandshake className="h-6 w-6" aria-hidden /> Hủy trước 24 giờ hoàn tiền 100%
            </li>
          </ul>
        </div>
        <p className="text-sm text-blue-100">© 2026 Gửi Gắm</p>
      </aside>
      <main className="flex flex-1 flex-col">
        <div className="border-b border-slate-200 px-4 py-3 lg:hidden">
          <Logo />
        </div>
        <div className="flex flex-1 items-start justify-center px-4 py-10 lg:items-center lg:px-12">{children}</div>
      </main>
    </div>
  );
}
