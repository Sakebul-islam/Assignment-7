"use server";

import { refresh } from "next/cache";
import { api, toActionState } from "@/lib/api";
import { compact, text } from "@/lib/form-data";
import type { ActionState } from "@/lib/types";

// E37 — blocking also ends the user's sessions
export async function setUserStatusAction(
  userId: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const response = await api(`/admin/users/${userId}/status`, {
    method: "PATCH",
    body: compact({
      status: text(formData, "status"),
      reason: text(formData, "reason"),
    }),
  });
  if (response.success) refresh();
  return toActionState(response);
}

// E38
export async function setUserRoleAction(
  userId: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const response = await api(`/admin/users/${userId}/role`, {
    method: "PATCH",
    body: { role: text(formData, "role") },
  });
  if (response.success) refresh();
  return toActionState(response);
}

// E40
export async function verifyPropertyAction(
  propertyId: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const decision = text(formData, "decision");
  const response = await api(`/admin/properties/${propertyId}/verify`, {
    method: "PATCH",
    body:
      decision === "REJECT"
        ? { decision, reason: text(formData, "reason") ?? "" }
        : { decision },
  });
  if (response.success) refresh();
  return toActionState(response);
}
