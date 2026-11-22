"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Choice } from "@/lib/choices";
import { cn } from "@/lib/utils";

export type { Choice };

// A shadcn Select that works inside plain forms (GET filters and Server Actions):
// Base UI submits the chosen value through a hidden input with this `name`.
// Pass an empty-value choice for "Any" / "Not set".
export function ChoiceSelect({
  name,
  id,
  choices,
  defaultValue = "",
  value,
  onValueChange,
  placeholder,
  className,
  triggerClassName,
  size,
  disabled,
  required,
  "aria-label": ariaLabel,
}: {
  name?: string;
  id?: string;
  choices: readonly Choice[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
  size?: "sm" | "default";
  disabled?: boolean;
  required?: boolean;
  "aria-label"?: string;
}) {
  const items = choices.map((choice) => ({
    value: choice.value,
    label: choice.label,
  }));

  return (
    <Select
      name={name}
      items={items}
      defaultValue={value === undefined ? defaultValue : undefined}
      value={value}
      onValueChange={(next) => onValueChange?.(next ?? "")}
      disabled={disabled}
      required={required}
    >
      <SelectTrigger
        id={id}
        size={size}
        aria-label={ariaLabel}
        className={cn("w-full", triggerClassName, className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {choices.map((choice) => (
          <SelectItem key={choice.value || "__empty"} value={choice.value}>
            {choice.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
