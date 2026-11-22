"use server";

import { refresh } from "next/cache";
import { api, failState, toActionState } from "@/lib/api";
import { compact, files, text } from "@/lib/form-data";
import { saveProfile } from "@/lib/session";
import type { ActionState, User } from "@/lib/types";

// E08
export async function updateProfileAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const response = await api<User>("/users/me", {
    method: "PATCH",
    body: compact({
      name: text(formData, "name"),
      phone: text(formData, "phone"),
      gender: text(formData, "gender"),
    }),
  });
  if (response.success) {
    await saveProfile(response.data);
    refresh();
  }
  return toActionState(response);
}

// E09 — one image in the "avatar" field
export async function updateAvatarAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const [avatar] = files(formData, "avatar");
  if (!avatar) return failState("Choose an image first");

  const form = new FormData();
  form.append("avatar", avatar, avatar.name);
  const response = await api<User>("/users/me/avatar", {
    method: "PATCH",
    form,
  });
  if (response.success) {
    await saveProfile(response.data);
    refresh();
  }
  return toActionState(response);
}
