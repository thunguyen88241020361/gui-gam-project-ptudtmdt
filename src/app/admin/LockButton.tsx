import { Lock, LockOpen } from "lucide-react";
import { ConfirmAction } from "@/components/form/ActionForm";
import { setUserLockAction } from "@/app/actions/admin";

/** Nút khóa / mở khóa tài khoản (07.3, 07.4), có hỏi xác nhận */
export function LockButton({ userId, locked, name, what }: { userId: string; locked: boolean; name: string; what: string }) {
  return locked ? (
    <ConfirmAction
      action={setUserLockAction}
      hidden={{ userId, lock: "0" }}
      label="Mở khóa"
      icon={<LockOpen className="h-4 w-4" aria-hidden />}
      variant="secondary"
      title={`Mở khóa ${name}?`}
      description={<p>Tài khoản đăng nhập lại được ngay{what === "đơn vị" ? " và đơn vị hiện lại trên sàn" : ""}.</p>}
      confirmLabel="Mở khóa"
    />
  ) : (
    <ConfirmAction
      action={setUserLockAction}
      hidden={{ userId, lock: "1" }}
      label="Khóa"
      icon={<Lock className="h-4 w-4" aria-hidden />}
      variant="danger"
      title={`Khóa ${name}?`}
      description={
        <p>
          Tài khoản không đăng nhập được nữa
          {what === "đơn vị" ? "; đơn vị bị ẩn khỏi sàn và gói của đơn vị bị bỏ khỏi giỏ hàng của khách" : ""}. Lịch đặt đã có vẫn giữ nguyên.
        </p>
      }
      fields={[{ name: "reason", label: "Lý do khóa", as: "textarea", required: true }]}
      confirmLabel="Khóa tài khoản"
      confirmVariant="dangerSolid"
    />
  );
}
