// Small readers for FormData in Server Actions. Empty inputs become undefined,
// so optional fields are left out of the request instead of failing validation.

export function text(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

export function texts(formData: FormData, name: string): string[] {
  return formData
    .getAll(name)
    .filter(
      (value): value is string =>
        typeof value === "string" && value.trim() !== "",
    )
    .map((value) => value.trim());
}

export function numberField(
  formData: FormData,
  name: string,
): number | undefined {
  const value = text(formData, name);
  if (value === undefined) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function files(formData: FormData, name: string): File[] {
  return formData
    .getAll(name)
    .filter((value): value is File => value instanceof File && value.size > 0);
}

export function compact<T extends Record<string, unknown>>(
  value: T,
): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, item]) => item !== undefined),
  ) as Partial<T>;
}

// Edit forms carry the saved values in a hidden "original" field (JSON).
// Only fields that differ are sent, so an untouched past date or an unchanged title is never re-validated.
export function changedOnly(
  formData: FormData,
  fields: Record<string, unknown>,
) {
  let original: Record<string, unknown> = {};
  try {
    original = JSON.parse(String(formData.get("original") ?? "{}")) as Record<
      string,
      unknown
    >;
  } catch {
    original = {};
  }
  const same = (a: unknown, b: unknown) =>
    Array.isArray(a) && Array.isArray(b)
      ? [...a].sort().join(",") === [...b].sort().join(",")
      : a === b;

  return Object.fromEntries(
    Object.entries(fields).filter(
      ([key, value]) =>
        value !== undefined && !same(value, original[key] ?? null),
    ),
  );
}

// Builds the multipart body the API expects: JSON in "data", files in "images"
export function multipart(
  data: Record<string, unknown> | null,
  images: File[] = [],
  fileField = "images",
) {
  const form = new FormData();
  if (data && Object.keys(data).length > 0)
    form.append("data", JSON.stringify(data));
  for (const image of images) form.append(fileField, image, image.name);
  return form;
}

// Only same-site paths are allowed after login (no open redirects)
export function safeNextPath(value: FormDataEntryValue | null) {
  return typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//")
    ? value
    : "/dashboard";
}
