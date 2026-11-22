"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import type { DefaultValues, FieldValues } from "react-hook-form";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { RhfForm, RhfSubmitButton } from "@/components/form/rhf-form";
import type { SchemaRef } from "@/components/form/schema-registry";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ActionState } from "@/lib/types";

type ButtonVariant = ComponentProps<typeof Button>["variant"];

type BaseProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  triggerLabel: ReactNode;
  triggerVariant?: ButtonVariant;
  title: string;
  description?: ReactNode;
  submitLabel: string;
  submitVariant?: ButtonVariant;
  children?: ReactNode;
};

// A button that opens a dialog for actions that need a confirmation or extra input.
// With `schema` and `defaultValues` the dialog's inputs are validated with React Hook Form + Zod.
export function ActionDialog<T extends FieldValues>({
  action,
  triggerLabel,
  triggerVariant = "outline",
  title,
  description,
  submitLabel,
  submitVariant = "default",
  children,
  schema,
  defaultValues,
}: BaseProps & {
  schema?: SchemaRef;
  defaultValues?: DefaultValues<T>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant={triggerVariant} size="sm" />}>
        {triggerLabel}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        {schema && defaultValues ? (
          <RhfForm
            schema={schema}
            defaultValues={defaultValues}
            action={action}
            onSuccess={() => setOpen(false)}
            className="grid gap-4"
          >
            {children}
            <DialogFooter>
              <RhfSubmitButton variant={submitVariant}>
                {submitLabel}
              </RhfSubmitButton>
            </DialogFooter>
          </RhfForm>
        ) : (
          <ActionForm
            action={action}
            onSuccess={() => setOpen(false)}
            className="grid gap-4"
          >
            {children}
            <DialogFooter>
              <SubmitButton variant={submitVariant}>{submitLabel}</SubmitButton>
            </DialogFooter>
          </ActionForm>
        )}
      </DialogContent>
    </Dialog>
  );
}
