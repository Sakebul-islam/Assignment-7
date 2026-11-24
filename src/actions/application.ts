"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { api, toActionState } from "@/lib/api";
import { compact, text } from "@/lib/form-data";
import type {
  ActionState,
  Application,
  CheckoutResult,
  Tenancy,
} from "@/lib/types";

// E21
export async function applyForRoomAction(
  roomId: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const response = await api<Application>(`/rooms/${roomId}/applications`, {
    method: "POST",
    body: compact({
      moveInDate: text(formData, "moveInDate") ?? "",
      message: text(formData, "message"),
    }),
  });
  if (!response.success) return toActionState(response);
  redirect(`/dashboard/applications/${response.data.id}?applied=1`);
}

// E24 — APPROVE reserves a seat for 48 hours and locks the price; REJECT needs a reason
export async function decideApplicationAction(
  applicationId: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const decision = text(formData, "decision");
  const response = await api<Application>(
    `/applications/${applicationId}/decision`,
    {
      method: "PATCH",
      body:
        decision === "REJECT"
          ? { decision, reason: text(formData, "reason") ?? "" }
          : { decision },
    },
  );
  if (response.success) refresh();
  return toActionState(response);
}

// E25
export async function withdrawApplicationAction(
  applicationId: string,
  _state: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const response = await api<Application>(
    `/applications/${applicationId}/withdraw`,
    { method: "PATCH" },
  );
  if (response.success) refresh();
  return toActionState(response);
}

// E26 — creates (or reuses) a Stripe Checkout Session and sends the browser to Stripe
export async function checkoutAction(
  applicationId: string,
  _state: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const response = await api<CheckoutResult>("/payments/checkout", {
    method: "POST",
    body: { applicationId },
  });
  if (!response.success) return toActionState(response);
  redirect(response.data.checkoutUrl);
}

// E34 — notice: the end date must leave at least the notice period
export async function giveNoticeAction(
  tenancyId: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const response = await api<Tenancy>(`/tenancies/${tenancyId}/notice`, {
    method: "PATCH",
    body: { endDate: text(formData, "endDate") ?? "" },
  });
  if (response.success) refresh();
  return toActionState(response);
}

// E35 — owner or admin
export async function endTenancyAction(
  tenancyId: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const response = await api<Tenancy>(`/tenancies/${tenancyId}/end`, {
    method: "PATCH",
    body: compact({
      endDate: text(formData, "endDate"),
      reason: text(formData, "reason"),
    }),
  });
  if (response.success) refresh();
  return toActionState(response);
}
