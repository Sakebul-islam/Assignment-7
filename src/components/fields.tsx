import { type ComponentProps, type ReactNode, useId } from "react";
import { ChoiceSelect } from "@/components/choice-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Textarea } from "@/components/ui/textarea";
import { enumChoices } from "@/lib/choices";
import { label as humanize } from "@/lib/format";
import { cn } from "@/lib/utils";

type FieldShellProps = {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function Field({
  label,
  htmlFor,
  hint,
  className,
  children,
}: FieldShellProps) {
  return (
    <div className={cn("grid gap-2.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

type TextFieldProps = ComponentProps<typeof Input> & {
  label: string;
  name: string;
  hint?: ReactNode;
};

const UUID_PATTERN =
  "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";

// Advanced optional filter. The server also ignores malformed UUIDs so shared
// links can never turn a typo into a 400 response.
export function UuidFilter(props: ComponentProps<typeof Input>) {
  return (
    <Input
      inputMode="text"
      autoComplete="off"
      spellCheck={false}
      maxLength={36}
      pattern={UUID_PATTERN}
      title="Paste a valid UUID, for example 01a21738-3c01-71a5-9f32-e53b64b5d208"
      placeholder="Paste a UUID (optional)"
      {...props}
    />
  );
}

export function TextField({
  label,
  name,
  hint,
  className,
  id,
  ...props
}: TextFieldProps) {
  // useId keeps ids unique when two forms on one page share field names
  const autoId = useId();
  const fieldId = id ?? `${name}-${autoId}`;
  return (
    <Field label={label} htmlFor={fieldId} hint={hint} className={className}>
      <Input id={fieldId} name={name} {...props} />
    </Field>
  );
}

type PasswordFieldProps = Omit<ComponentProps<typeof PasswordInput>, "type"> & {
  label: string;
  name: string;
  hint?: ReactNode;
};

export function PasswordField({
  label,
  name,
  hint,
  className,
  id,
  ...props
}: PasswordFieldProps) {
  const autoId = useId();
  const fieldId = id ?? `${name}-${autoId}`;
  return (
    <Field label={label} htmlFor={fieldId} hint={hint} className={className}>
      <PasswordInput id={fieldId} name={name} {...props} />
    </Field>
  );
}

type TextAreaFieldProps = ComponentProps<typeof Textarea> & {
  label: string;
  name: string;
  hint?: ReactNode;
};

export function TextAreaField({
  label,
  name,
  hint,
  className,
  id,
  ...props
}: TextAreaFieldProps) {
  // useId keeps ids unique when two forms on one page share field names
  const autoId = useId();
  const fieldId = id ?? `${name}-${autoId}`;
  return (
    <Field label={label} htmlFor={fieldId} hint={hint} className={className}>
      <Textarea id={fieldId} name={name} {...props} />
    </Field>
  );
}

type EnumSelectProps = {
  name: string;
  id?: string;
  options: readonly string[];
  // Adds a first option with an empty value (for "any" filters or optional fields)
  emptyOption?: string;
  // Shown instead of the generic Title Case label
  labels?: Record<string, string>;
  defaultValue?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-label"?: string;
};

type SelectFieldProps = EnumSelectProps & {
  label: string;
  hint?: ReactNode;
};

export function SelectField({
  label,
  name,
  hint,
  className,
  id,
  ...props
}: SelectFieldProps) {
  // useId keeps ids unique when two forms on one page share field names
  const autoId = useId();
  const fieldId = id ?? `${name}-${autoId}`;
  return (
    <Field label={label} htmlFor={fieldId} hint={hint} className={className}>
      <EnumSelect id={fieldId} name={name} {...props} />
    </Field>
  );
}

// A shadcn dropdown over enum values; submits like a native <select>
export function EnumSelect({
  options,
  emptyOption,
  labels,
  defaultValue,
  className,
  ...props
}: EnumSelectProps) {
  return (
    <ChoiceSelect
      choices={enumChoices(
        options,
        (option) => labels?.[option] ?? humanize(option),
        emptyOption,
      )}
      defaultValue={defaultValue ?? ""}
      className={cn("w-full", className)}
      {...props}
    />
  );
}

// A labelled group of controls (checkbox lists, image pickers)
export function FieldGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="grid gap-1.5">
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      {children}
    </fieldset>
  );
}

// Native checkboxes post every checked value under the same name (FormData.getAll)
export function CheckboxGroup({
  name,
  options,
  defaultChecked = [],
  labels,
}: {
  name: string;
  options: readonly string[];
  defaultChecked?: readonly string[];
  labels?: Record<string, ReactNode>;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <label
          key={option}
          className="flex cursor-pointer items-center gap-1.5 rounded-md border bg-card px-3 py-1.5 text-sm transition-colors select-none hover:bg-muted has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
        >
          <input
            type="checkbox"
            name={name}
            value={option}
            defaultChecked={defaultChecked.includes(option)}
            className="sr-only"
          />
          {labels?.[option] ?? humanize(option)}
        </label>
      ))}
    </div>
  );
}
