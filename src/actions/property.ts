"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { api, toActionState } from "@/lib/api";
import {
  changedOnly,
  compact,
  files,
  multipart,
  numberField,
  text,
  texts,
} from "@/lib/form-data";
import type { ActionState, PropertyDetail, RoomDetail } from "@/lib/types";

function propertyFields(formData: FormData) {
  return {
    title: text(formData, "title"),
    description: text(formData, "description"),
    city: text(formData, "city"),
    area: text(formData, "area"),
    address: text(formData, "address"),
    amenities: texts(formData, "amenities"),
  };
}

// E10
export async function createPropertyAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const data = compact({
    ...propertyFields(formData),
    houseRules: text(formData, "houseRules"),
  });
  const response = await api<PropertyDetail>("/properties", {
    method: "POST",
    form: multipart(data, files(formData, "images")),
  });
  if (!response.success) return toActionState(response);
  redirect(`/dashboard/properties/${response.data.id}?created=1`);
}

// E14 — an edited property goes back to PENDING review
export async function updatePropertyAction(
  propertyId: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const data: Record<string, unknown> = changedOnly(formData, {
    ...propertyFields(formData),
    houseRules: text(formData, "houseRules") ?? null,
  });
  const removeImageIds = texts(formData, "removeImageIds");
  if (removeImageIds.length) data.removeImageIds = removeImageIds;

  const response = await api<PropertyDetail>(`/properties/${propertyId}`, {
    method: "PATCH",
    form: multipart(data, files(formData, "images")),
  });
  if (response.success) refresh();
  return toActionState(response);
}

// E15 — owner (own property) or admin
export async function deletePropertyAction(
  propertyId: string,
  redirectTo: string | null,
  _state: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const response = await api(`/properties/${propertyId}`, { method: "DELETE" });
  if (!response.success) return toActionState(response);
  if (redirectTo) redirect(redirectTo);
  refresh();
  return toActionState(response);
}

function roomFields(formData: FormData) {
  return {
    title: text(formData, "title"),
    roomType: text(formData, "roomType"),
    monthlyRent: numberField(formData, "monthlyRent"),
    deposit: numberField(formData, "deposit"),
    capacity: numberField(formData, "capacity"),
    genderPreference: text(formData, "genderPreference"),
    availableFrom: text(formData, "availableFrom"),
  };
}

// E16
export async function createRoomAction(
  propertyId: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const response = await api<RoomDetail>(`/properties/${propertyId}/rooms`, {
    method: "POST",
    form: multipart(compact(roomFields(formData)), files(formData, "images")),
  });
  if (response.success) refresh();
  return toActionState(response);
}

// E19
export async function updateRoomAction(
  roomId: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const data: Record<string, unknown> = changedOnly(
    formData,
    roomFields(formData),
  );
  const removeImageIds = texts(formData, "removeImageIds");
  if (removeImageIds.length) data.removeImageIds = removeImageIds;

  const response = await api<RoomDetail>(`/rooms/${roomId}`, {
    method: "PATCH",
    form: multipart(data, files(formData, "images")),
  });
  if (response.success) refresh();
  return toActionState(response);
}

// E20 — owner (own room) or admin
export async function deleteRoomAction(
  roomId: string,
  redirectTo: string,
  _state: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const response = await api(`/rooms/${roomId}`, { method: "DELETE" });
  if (!response.success) return toActionState(response);
  redirect(redirectTo);
}
