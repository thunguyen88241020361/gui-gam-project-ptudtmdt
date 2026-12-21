import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const font = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
});

export const metadata: Metadata = {
  title: { default: "Gửi Gắm · Đặt dịch vụ chăm sóc người lớn tuổi", template: "%s · Gửi Gắm" },
  description: "Trao gửi yêu thương, gắn kết an tâm. Tìm, so sánh và đặt lịch dịch vụ chăm sóc người lớn tuổi tại nhà.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#315F91" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={font.variable}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-700 antialiased">{children}</body>
    </html>
  );
}
