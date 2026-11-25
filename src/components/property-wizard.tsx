"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  Loader2Icon,
} from "lucide-react";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { createPropertyAction } from "@/actions/property";
import { FieldGroup } from "@/components/fields";
import { PendingContext } from "@/components/form/pending";
import {
  PropertyBasicsFields,
  PropertyExtrasFields,
} from "@/components/listing-fields";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/ui/dropzone";
import { label } from "@/lib/format";
import { type PropertyValues, propertySchema } from "@/lib/schemas";
import type { ActionState } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  draftValues,
  EMPTY_PROPERTY_DRAFT,
  useUiStore,
} from "@/stores/ui-store";

const STEPS = [
  { title: "Basics", text: "Name, description and address" },
  { title: "Amenities", text: "What the place offers and its rules" },
  { title: "Photos", text: "Up to 8 images (optional)" },
  { title: "Review", text: "Check everything and submit" },
] as const;

// Which fields each step validates before moving on
const STEP_FIELDS: (keyof PropertyValues)[][] = [
  ["title", "description", "city", "area", "address"],
  ["amenities", "houseRules"],
  [],
  [],
];

const initialState: ActionState = { ok: false, message: "" };

// Four-step "new property" form. Values live in React Hook Form; the draft is mirrored
// into the Zustand store (persisted) so a refresh keeps the owner's progress.
export function PropertyWizard() {
  const draft = useUiStore((state) => state.propertyDraft);
  const updateDraft = useUiStore((state) => state.updatePropertyDraft);
  const resetDraft = useUiStore((state) => state.resetPropertyDraft);
  const step = draft.step;

  const form = useForm<PropertyValues>({
    resolver: zodResolver(propertySchema),
    defaultValues: draftValues(EMPTY_PROPERTY_DRAFT),
    mode: "onTouched",
  });
  const [state, formAction, pending] = useActionState(
    createPropertyAction,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const handledAt = useRef<number | undefined>(undefined);

  // Load the persisted draft once on mount; later changes flow from the form into the store
  // biome-ignore lint/correctness/useExhaustiveDependencies: run once after hydration
  useEffect(() => {
    form.reset(draftValues(draft), { keepDefaultValues: true });
  }, []);

  useEffect(() => {
    if (!state.at || handledAt.current === state.at) return;
    handledAt.current = state.at;
    if (state.ok) {
      toast.success(state.message);
      resetDraft();
      form.reset(draftValues(EMPTY_PROPERTY_DRAFT));
      formRef.current?.reset();
    } else {
      toast.error(state.message);
    }
  }, [state, resetDraft, form]);

  const saveDraft = (patch: Partial<typeof draft> = {}) =>
    updateDraft({ ...form.getValues(), ...patch });

  const next = async () => {
    const valid = await form.trigger(STEP_FIELDS[step]);
    if (!valid) return;
    saveDraft({ step: Math.min(step + 1, STEPS.length - 1) });
  };
  const back = () => saveDraft({ step: Math.max(step - 1, 0) });

  const submit = form.handleSubmit(() => {
    if (!formRef.current) return;
    const formData = new FormData(formRef.current);
    startTransition(() => formAction(formData));
  });

  const values = form.watch();
  const imageCount = formRef.current
    ? ((formRef.current.elements.namedItem("images") as HTMLInputElement | null)
        ?.files?.length ?? 0)
    : 0;

  return (
    <FormProvider {...form}>
      <PendingContext value={pending}>
        <form
          ref={formRef}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (step === STEPS.length - 1) void submit();
            else void next();
          }}
          className="grid gap-8"
        >
          <ol className="grid grid-cols-4 gap-2">
            {STEPS.map((item, index) => {
              const done = index < step;
              const current = index === step;
              return (
                <li key={item.title} className="grid gap-2">
                  <div
                    className={cn(
                      "h-1 rounded-full transition-colors",
                      done || current ? "bg-brand" : "bg-muted",
                    )}
                  />
                  <div className="hidden sm:block">
                    <p
                      className={cn(
                        "flex items-center gap-1.5 text-sm font-medium",
                        !done && !current && "text-muted-foreground",
                      )}
                    >
                      {done ? (
                        <CheckIcon className="size-3.5 text-brand" />
                      ) : null}
                      {index + 1}. {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="text-sm font-medium sm:hidden">
            Step {step + 1} of {STEPS.length}: {STEPS[step].title}
          </p>

          <section
            className={cn("grid gap-5", step !== 0 && "hidden")}
            aria-hidden={step !== 0}
          >
            <PropertyBasicsFields />
          </section>
          <section
            className={cn("grid gap-5", step !== 1 && "hidden")}
            aria-hidden={step !== 1}
          >
            <PropertyExtrasFields />
          </section>
          {/* The photo step stays mounted on every step so the chosen files are kept */}
          <section
            className={cn("grid gap-5", step !== 2 && "hidden")}
            aria-hidden={step !== 2}
          >
            <FieldGroup label="Photos (optional)">
              <Dropzone name="images" multiple max={8} />
            </FieldGroup>
          </section>
          {step === 3 ? (
            <section className="grid gap-4">
              <dl className="grid gap-3 rounded-xl border bg-card p-5 text-sm sm:grid-cols-2">
                <Review label="Title" value={values.title} />
                <Review
                  label="Location"
                  value={`${values.address}, ${values.area}, ${values.city}`}
                />
                <Review label="Description" value={values.description} wide />
                <Review
                  label="Amenities"
                  value={
                    values.amenities.length
                      ? values.amenities.map(label).join(", ")
                      : "None"
                  }
                />
                <Review
                  label="House rules"
                  value={values.houseRules || "None"}
                />
                <Review label="Photos" value={`${imageCount} selected`} />
              </dl>
              <p className="text-xs text-muted-foreground">
                Your property goes to our team for review. It appears in search
                once approved, and you can add rooms right after submitting.
              </p>
            </section>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
            <Button
              type="button"
              variant="ghost"
              onClick={back}
              disabled={step === 0 || pending}
            >
              <ArrowLeftIcon /> Back
            </Button>
            <div className="flex items-center gap-2">
              {step > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetDraft();
                    form.reset(draftValues(EMPTY_PROPERTY_DRAFT));
                    formRef.current?.reset();
                  }}
                  disabled={pending}
                >
                  Start over
                </Button>
              ) : null}
              {step < STEPS.length - 1 ? (
                <Button type="submit">
                  Continue <ArrowRightIcon />
                </Button>
              ) : (
                <Button type="submit" disabled={pending}>
                  {pending ? (
                    <Loader2Icon className="animate-spin" />
                  ) : (
                    <CheckIcon />
                  )}
                  Submit for review
                </Button>
              )}
            </div>
          </div>
        </form>
      </PendingContext>
    </FormProvider>
  );
}

function Review({
  label: title,
  value,
  wide,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={cn("grid gap-1", wide && "sm:col-span-2")}>
      <dt className="text-xs text-muted-foreground">{title}</dt>
      <dd className="whitespace-pre-line">{value || "—"}</dd>
    </div>
  );
}
