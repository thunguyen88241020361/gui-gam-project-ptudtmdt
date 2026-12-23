"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button, type ButtonVariant } from "./Button";

/** Nút submit trong <form action={serverAction}>: tự hiện trạng thái đang xử lý */
export function SubmitButton({
  children,
  variant = "primary",
  className = "",
  pendingText,
  ...rest
}: {
  children: React.ReactNode;
  variant?: ButtonVariant;
  className?: string;
  pendingText?: string;
  name?: string;
  value?: string;
  disabled?: boolean;
  formAction?: (formData: FormData) => void | Promise<void>;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} className={className} disabled={pending || rest.disabled} {...rest}>
      {pending && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
      {pending && pendingText ? pendingText : children}
    </Button>
  );
}
