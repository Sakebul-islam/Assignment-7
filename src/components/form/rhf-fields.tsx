"use client";

import { type ComponentProps, type ReactNode, useId } from "react";
import { useController, useFormContext, useFormState } from "react-hook-form";
import { ChoiceSelect } from "@/components/choice-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Textarea } from "@/components/ui/textarea";
import { enumChoices } from "@/lib/choices";
import { label as humanize } from "@/lib/format";
import { cn } from "@/lib/utils";

// Field shell with label, hint and the current validation error
function Shell({
  label,
  htmlFor,
  hint,
  error,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("grid gap-2.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p
          id={`${htmlFor}-error`}
          role="alert"
          className="text-xs text-destructive"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

// useFormState subscribes this field to its own errors, which also works with the React Compiler
function useFieldError(name: string) {
  const { errors } = useFormState({ name });
  const error = name
    .split(".")
    .reduce<unknown>(
      (current, key) =>
        current && typeof current === "object"
          ? (current as Record<string, unknown>)[key]
          : undefined,
      errors,
    ) as { message?: string } | undefined;
  return error?.message;
}

type TextProps = Omit<ComponentProps<typeof Input>, "name"> & {
  label: string;
  name: string;
  hint?: ReactNode;
};

export function RhfText({
  label,
  name,
  hint,
  className,
  id,
  ...props
}: TextProps) {
  const { register } = useFormContext();
  const error = useFieldError(name);
  const autoId = useId();
  const fieldId = id ?? `${name}-${autoId}`;
  return (
    <Shell
      label={label}
      htmlFor={fieldId}
      hint={hint}
      error={error}
      className={className}
    >
      <Input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined
        }
        {...props}
        {...register(name)}
      />
    </Shell>
  );
}

type PasswordProps = Omit<ComponentProps<typeof PasswordInput>, "name"> & {
  label: string;
  name: string;
  hint?: ReactNode;
};

export function RhfPassword({
  label,
  name,
  hint,
  className,
  id,
  ...props
}: PasswordProps) {
  const { register } = useFormContext();
  const error = useFieldError(name);
  const autoId = useId();
  const fieldId = id ?? `${name}-${autoId}`;
  return (
    <Shell
      label={label}
      htmlFor={fieldId}
      hint={hint}
      error={error}
      className={className}
    >
      <PasswordInput
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined
        }
        {...props}
        {...register(name)}
      />
    </Shell>
  );
}

type TextAreaProps = Omit<ComponentProps<typeof Textarea>, "name"> & {
  label: string;
  name: string;
  hint?: ReactNode;
};

export function RhfTextArea({
  label,
  name,
  hint,
  className,
  id,
  ...props
}: TextAreaProps) {
  const { register } = useFormContext();
  const error = useFieldError(name);
  const autoId = useId();
  const fieldId = id ?? `${name}-${autoId}`;
  return (
    <Shell
      label={label}
      htmlFor={fieldId}
      hint={hint}
      error={error}
      className={className}
    >
      <Textarea
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined
        }
        {...props}
        {...register(name)}
      />
    </Shell>
  );
}

// shadcn Select bound through a controller; its hidden input still submits with the form
export function RhfSelect({
  label,
  name,
  options,
  emptyOption,
  labels,
  hint,
  className,
  placeholder,
}: {
  label: string;
  name: string;
  options: readonly string[];
  emptyOption?: string;
  labels?: Record<string, string>;
  hint?: ReactNode;
  className?: string;
  placeholder?: string;
}) {
  const { field, fieldState } = useController({ name });
  const autoId = useId();
  const fieldId = `${name}-${autoId}`;
  return (
    <Shell
      label={label}
      htmlFor={fieldId}
      hint={hint}
      error={fieldState.error?.message}
      className={className}
    >
      <ChoiceSelect
        id={fieldId}
        name={name}
        value={field.value ?? ""}
        onValueChange={(value) => {
          field.onChange(value);
          field.onBlur();
        }}
        placeholder={placeholder}
        choices={enumChoices(
          options,
          (option) => labels?.[option] ?? humanize(option),
          emptyOption,
        )}
      />
    </Shell>
  );
}

// Pill checkboxes; every checked value is posted under the same name
export function RhfCheckboxGroup({
  label,
  name,
  options,
  labels,
  hint,
}: {
  label: string;
  name: string;
  options: readonly string[];
  labels?: Record<string, ReactNode>;
  hint?: ReactNode;
}) {
  const { register } = useFormContext();
  const error = useFieldError(name);
  const autoId = useId();
  return (
    <fieldset className="grid gap-2.5">
      <legend className="mb-1 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border bg-card px-3 py-1.5 text-sm transition-colors select-none hover:bg-muted has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="checkbox"
              value={option}
              className="sr-only"
              {...register(name)}
            />
            {labels?.[option] ?? humanize(option)}
          </label>
        ))}
      </div>
      {error ? (
        <p
          id={`${name}-${autoId}-error`}
          role="alert"
          className="text-xs text-destructive"
        >
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </fieldset>
  );
}

// Radio buttons drawn as selectable cards (used for the register role)
export function RhfRadioCards({
  label,
  name,
  options,
}: {
  label: string;
  name: string;
  options: { value: string; title: string; text: string; icon: ReactNode }[];
}) {
  const { register } = useFormContext();
  const error = useFieldError(name);
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="grid cursor-pointer gap-2 rounded-xl border bg-card p-3.5 transition-colors hover:bg-muted/60 has-checked:border-foreground has-checked:ring-1 has-checked:ring-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              value={option.value}
              className="sr-only"
              {...register(name)}
            />
            {option.icon}
            <span className="text-sm leading-tight font-medium">
              {option.title}
            </span>
            <span className="text-xs text-muted-foreground">{option.text}</span>
          </label>
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
