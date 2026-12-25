import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { HOTLINE, SUPPORT_EMAIL } from "@/lib/constants";

const COLUMNS = [
  {
    title: "Dịch vụ",
    links: [
      { href: "/tim-kiem", label: "Tìm dịch vụ chăm sóc" },
      { href: "/so-sanh", label: "So sánh giá" },
      { href: "/cam-nang", label: "Cẩm nang chăm sóc" },
      { href: "/dang-ky-doi-tac", label: "Trở thành đối tác" },
    ],
  },
  {
    title: "Hỗ trợ",
    links: [
      { href: "/hoi-dap", label: "Câu hỏi thường gặp" },
      { href: "/chinh-sach-huy-lich", label: "Chính sách hủy lịch" },
      { href: "/lien-he", label: "Liên hệ" },
    ],
  },
  {
    title: "Về Gửi Gắm",
    links: [
      { href: "/gioi-thieu", label: "Giới thiệu" },
      { href: "/dieu-khoan", label: "Điều khoản sử dụng" },
      { href: "/bao-mat", label: "Chính sách bảo mật" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="container-page grid gap-8 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark onDark />
            <span className="text-[22px] font-bold text-white">Gửi Gắm</span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-6">
            Trao gửi yêu thương, gắn kết an tâm. Sàn kết nối gia đình với các đơn vị chăm sóc người lớn tuổi tại nhà uy tín.
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4" aria-hidden /> Hotline: {HOTLINE}
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4" aria-hidden />
              <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-white">
                {SUPPORT_EMAIL}
              </a>
            </li>
          </ul>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="text-[15px] font-semibold text-white">{col.title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-700 py-4 text-center text-[13px] text-slate-400">
        © 2026 Gửi Gắm · Đồ án học phần Phát triển ứng dụng thương mại điện tử
      </div>
    </footer>
  );
}
