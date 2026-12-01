export type ControlSize = "sm" | "md" | "lg";

/** 입력 계열(Input, Select, DatePicker) 공통 높이/글자 크기 — src/css/common/components/field.css */
export const controlSize: Record<ControlSize, string> = {
  sm: "control--sm",
  md: "control--md",
  lg: "control--lg",
};

/** 입력 계열 공통 테두리/포커스/비활성 스타일 */
export function controlClass(invalid?: boolean) {
  return invalid ? "control control--invalid" : "control";
}

/** 여러 ref 를 하나로 합치기 */
export function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (el: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(el);
      else if (ref) (ref as React.RefObject<T | null>).current = el;
    }
  };
}
