"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  startTransition,
  useActionState,
  useContext,
  useEffect,
  useRef,
} from "react";
import {
  type DefaultValues,
  type FieldValues,
  FormProvider,
  type Path,
  useForm,
  useFormState,
} from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { PendingContext } from "@/components/form/pending";
import {
  resolveSchema,
  type SchemaRef,
} from "@/components/form/schema-registry";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/types";

type FormAction = (
  state: ActionState,
  formData: FormData,
) => Promise<ActionState>;

const initialState: ActionState = { ok: false, message: "" };

export function useFormPending() {
  return useContext(PendingContext);
}

type RhfFormProps<T extends FieldValues> = {
  schema: SchemaRef;
  defaultValues: DefaultValues<T>;
  action: FormAction;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
  id?: string;
};

// React Hook Form + Zod on the client, a Server Action on submit.
// Validation runs as the user types; the API's field errors are shown under the matching field.
export function RhfForm<T extends FieldValues>({
  schema,
  defaultValues,
  action,
  children,
  className,
  resetOnSuccess = false,
  onSuccess,
  id,
}: RhfFormProps<T>) {
  const form = useForm<T>({
    resolver: zodResolver(resolveSchema(schema) as unknown as z.ZodType<T, T>),
    defaultValues,
    mode: "onTouched",
  });
  const [state, formAction, pending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const handledAt = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!state.at || handledAt.current === state.at) return;
    handledAt.current = state.at;
    if (state.ok) {
      toast.success(state.message);
      if (resetOnSuccess) {
        form.reset();
        formRef.current?.reset();
      }
      onSuccess?.();
      return;
    }
    toast.error(state.message);
    // "body.monthlyRent" → "monthlyRent"
    for (const issue of state.errors ?? []) {
      const name = issue.path.replace(/^body\./, "") as Path<T>;
      if (name in (form.getValues() as object)) {
        form.setError(name, { type: "server", message: issue.message });
      }
    }
  }, [state, resetOnSuccess, onSuccess, form]);

  const unmatched = (state.errors ?? []).filter(
    (issue) =>
      !(issue.path.replace(/^body\./, "") in (form.getValues() as object)),
  );

  return (
    <FormProvider {...form}>
      <form
        id={id}
        ref={formRef}
        noValidate
        className={className}
        onSubmit={(event) => {
          const submitter = (event.nativeEvent as SubmitEvent).submitter;
          const element = event.currentTarget;
          form.handleSubmit(() => {
            // The native form still carries every field (files and hidden inputs included)
            const formData = new FormData(element, submitter);
            startTransition(() => formAction(formData));
          })(event);
        }}
      >
        <PendingContext value={pending}>{children}</PendingContext>
        {!state.ok && state.at && unmatched.length ? (
          <div role="alert" className="text-sm text-destructive">
            <p className="font-medium">{state.message}</p>
            <ul className="mt-1 list-disc pl-5">
              {unmatched.map((issue) => (
                <li key={`${issue.path}-${issue.message}`}>
                  <span className="font-mono text-xs">{issue.path}</span>:{" "}
                  {issue.message}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </form>
    </FormProvider>
  );
}

export function RhfSubmitButton({
  children,
  disabled,
  ...props
}: ComponentProps<typeof Button>) {
  const pending = useFormPending();
  const { isSubmitting } = useFormState();
  return (
    <Button
      type="submit"
      disabled={pending || isSubmitting || disabled}
      {...props}
    >
      {pending ? <Loader2Icon className="animate-spin" /> : null}
      {children}
    </Button>
  );
}
