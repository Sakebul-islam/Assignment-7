"use client";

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
import { toast } from "sonner";
import { PendingContext } from "@/components/form/pending";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/types";

type FormAction = (
  state: ActionState,
  formData: FormData,
) => Promise<ActionState>;

const initialState: ActionState = { ok: false, message: "" };

type ActionFormProps = {
  action: FormAction;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
};

// Runs a Server Action, shows the API message as a toast and lists field errors.
// Submitting through onSubmit keeps what the user typed when the API rejects it.
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  onSuccess,
}: ActionFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const handledAt = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!state.at || handledAt.current === state.at) return;
    handledAt.current = state.at;
    if (state.ok) {
      toast.success(state.message);
      if (resetOnSuccess) formRef.current?.reset();
      onSuccess?.();
    } else {
      toast.error(state.message);
    }
  }, [state, resetOnSuccess, onSuccess]);

  return (
    <form
      ref={formRef}
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        const formData = new FormData(event.currentTarget, submitter);
        startTransition(() => formAction(formData));
      }}
    >
      <PendingContext value={pending}>{children}</PendingContext>
      {!state.ok && state.at ? (
        <div role="alert" className="text-sm text-destructive">
          <p className="font-medium">{state.message}</p>
          {state.errors?.length ? (
            <ul className="mt-1 list-disc pl-5">
              {state.errors.map((issue) => (
                <li key={`${issue.path}-${issue.message}`}>
                  <span className="font-mono text-xs">{issue.path}</span>:{" "}
                  {issue.message}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}

export function SubmitButton({
  children,
  disabled,
  ...props
}: ComponentProps<typeof Button>) {
  const pending = useContext(PendingContext);
  return (
    <Button type="submit" disabled={pending || disabled} {...props}>
      {pending ? <Loader2Icon className="animate-spin" /> : null}
      {children}
    </Button>
  );
}
