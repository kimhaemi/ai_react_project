"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import type { ChoiceOption } from "./Checkbox";
import { FieldMessage, type FieldBaseProps } from "./Field";

export interface RadioGroupProps<V extends string = string> extends FieldBaseProps {
  options: ChoiceOption<V>[];
  value: V | null;
  onChange: (value: V) => void;
  direction?: "row" | "column";
  /** 버튼 모양(세그먼트)으로 표시 */
  variant?: "default" | "button";
  disabled?: boolean;
  name?: string;
  className?: string;
}

export function RadioGroup<V extends string = string>({
  options,
  value,
  onChange,
  direction = "row",
  variant = "default",
  label,
  hint,
  error,
  required,
  disabled,
  name,
  className,
}: RadioGroupProps<V>) {
  const id = useId();
  const groupName = name ?? id;

  return (
    <fieldset
      role="radiogroup"
      className={cn("field", className)}
      aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
    >
      {label && (
        <legend className="field__legend">
          {label}
          {required && <span className="field__required">*</span>}
        </legend>
      )}

      {variant === "button" ? (
        <div className="segment">
          {options.map((o) => {
            const checked = value === o.value;
            const off = disabled || o.disabled;
            return (
              <label
                key={o.value}
                className={cn("segment__item", checked && "segment__item--checked", off && "segment__item--disabled")}
              >
                <input
                  type="radio"
                  name={groupName}
                  value={o.value}
                  checked={checked}
                  disabled={off}
                  onChange={() => onChange(o.value)}
                  className="sr-only"
                />
                {o.label}
              </label>
            );
          })}
        </div>
      ) : (
        <div className={cn("choice-group", direction === "column" && "choice-group--column")}>
          {options.map((o) => {
            const off = disabled || o.disabled;
            return (
              <label
                key={o.value}
                className={cn("choice", off && "choice--disabled")}
              >
                <input
                  type="radio"
                  name={groupName}
                  value={o.value}
                  checked={value === o.value}
                  disabled={off}
                  onChange={() => onChange(o.value)}
                  className="choice__input"
                />
                <span className="choice__text">
                  <span className="choice__label">{o.label}</span>
                  {o.description && <span className="choice__desc">{o.description}</span>}
                </span>
              </label>
            );
          })}
        </div>
      )}
      <FieldMessage id={id} hint={hint} error={error} />
    </fieldset>
  );
}
