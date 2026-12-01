import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface FieldBaseProps {
  label?: ReactNode;
  /** 아래에 표시할 도움말 */
  hint?: ReactNode;
  /** 오류 메시지 (있으면 빨간 테두리) */
  error?: ReactNode;
  required?: boolean;
}

/** 라벨 + 입력 요소 + 도움말/오류 메시지 묶음 */
export function Field({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}: FieldBaseProps & { id: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("field", className)}>
      {label && (
        <label htmlFor={id} className="field__label">
          {label}
          {required && <span className="field__required">*</span>}
        </label>
      )}
      {children}
      <FieldMessage id={id} hint={hint} error={error} />
    </div>
  );
}

export function FieldMessage({ id, hint, error }: { id: string; hint?: ReactNode; error?: ReactNode }) {
  if (error) {
    return (
      <p id={`${id}-error`} role="alert" className="field__msg field__msg--error">
        {error}
      </p>
    );
  }
  return hint ? (
    <p id={`${id}-hint`} className="field__msg">
      {hint}
    </p>
  ) : null;
}

/** aria-describedby 값 */
export const describedBy = (id: string, { hint, error }: FieldBaseProps) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;
