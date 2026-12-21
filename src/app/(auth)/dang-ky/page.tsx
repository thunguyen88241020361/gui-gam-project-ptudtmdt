import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { HOME_BY_ROLE } from "@/lib/constants";
import { RegisterForm } from "./RegisterForm";

export const metadata = { title: "Đăng ký" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(HOME_BY_ROLE[user.role]);
  return <RegisterForm callbackUrl={callbackUrl ?? ""} />;
}
