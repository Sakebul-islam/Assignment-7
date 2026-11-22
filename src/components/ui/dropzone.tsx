"use client";

import { ImagePlusIcon, XIcon } from "lucide-react";
import Image from "next/image";
import {
  type ChangeEvent,
  type DragEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useFormPendingState } from "@/components/form/pending";
import { cn } from "@/lib/utils";

type Preview = { key: string; url: string; name: string; size: number };

const formatSize = (bytes: number) =>
  bytes >= 1_048_576
    ? `${(bytes / 1_048_576).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

// Image picker with drag and drop. The chosen files live in a real <input type="file">
// so the surrounding form submits them like before. Set `submitOnChange` to submit the
// form as soon as files are chosen (used for the avatar, which has no upload button).
export function Dropzone({
  name,
  multiple = false,
  max = multiple ? 8 : 1,
  maxSizeMb = 5,
  accept = "image/jpeg,image/png,image/webp",
  hint,
  submitOnChange = false,
  disabled = false,
  className,
}: {
  name: string;
  multiple?: boolean;
  max?: number;
  maxSizeMb?: number;
  accept?: string;
  hint?: string;
  submitOnChange?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useFormPendingState();
  const describedBy = useId();

  // Free object URLs when previews change or the component unmounts
  useEffect(
    () => () => {
      for (const preview of previews) URL.revokeObjectURL(preview.url);
    },
    [previews],
  );

  const applyFiles = (incoming: FileList | File[]) => {
    const input = inputRef.current;
    if (!input) return;
    const allowed = accept.split(",").map((type) => type.trim());
    const chosen: File[] = [];
    let problem: string | null = null;
    for (const file of Array.from(incoming)) {
      if (!allowed.includes(file.type)) {
        problem = `${file.name} is not a JPEG, PNG or WebP image.`;
        continue;
      }
      if (file.size > maxSizeMb * 1_048_576) {
        problem = `${file.name} is larger than ${maxSizeMb} MB.`;
        continue;
      }
      chosen.push(file);
      if (chosen.length === max) break;
    }
    if (incoming.length > max)
      problem = `You can add up to ${max} image${max === 1 ? "" : "s"}.`;
    setError(problem);

    const transfer = new DataTransfer();
    for (const file of chosen) transfer.items.add(file);
    input.files = transfer.files;
    setPreviews(
      chosen.map((file) => ({
        key: `${file.name}-${file.size}-${file.lastModified}`,
        url: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
      })),
    );
    if (chosen.length && submitOnChange) input.form?.requestSubmit();
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) applyFiles(event.dataTransfer.files);
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) applyFiles(event.target.files);
  };

  const clear = () => {
    const input = inputRef.current;
    if (input) input.value = "";
    setPreviews([]);
    setError(null);
  };

  return (
    <div className={cn("grid gap-3", className)}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: drag target; the real control is the button inside */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative grid justify-items-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center transition-colors",
          dragging
            ? "border-brand bg-brand-soft/50"
            : "border-input bg-card hover:border-foreground/30 hover:bg-muted/40",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          name={name}
          accept={accept}
          multiple={multiple}
          onChange={onChange}
          aria-describedby={describedBy}
          className="sr-only"
          tabIndex={-1}
        />
        <span className="flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <ImagePlusIcon className="size-5" />
        </span>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
          className="text-sm font-medium after:absolute after:inset-0 after:content-['']"
        >
          <span className="text-brand underline-offset-4 hover:underline">
            Choose {multiple ? "images" : "an image"}
          </span>
          <span className="text-muted-foreground"> or drag and drop</span>
        </button>
        <p id={describedBy} className="text-xs text-muted-foreground">
          {hint ??
            `JPEG, PNG or WebP, up to ${maxSizeMb} MB${multiple ? ` each, ${max} at most` : ""}.`}
        </p>
      </div>

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}

      {previews.length ? (
        <ul className="flex flex-wrap gap-3">
          {previews.map((preview) => (
            <li key={preview.key} className="grid w-24 gap-1 text-xs">
              <span className="relative block aspect-square w-full overflow-hidden rounded-md border">
                <Image
                  src={preview.url}
                  alt=""
                  fill
                  unoptimized
                  sizes="96px"
                  className="object-cover"
                />
              </span>
              <span
                className="truncate text-muted-foreground"
                title={preview.name}
              >
                {preview.name}
              </span>
              <span className="text-muted-foreground">
                {formatSize(preview.size)}
              </span>
            </li>
          ))}
          <li className="self-start">
            <button
              type="button"
              onClick={clear}
              disabled={pending}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <XIcon className="size-3.5" /> Clear
            </button>
          </li>
        </ul>
      ) : null}

      {pending && previews.length ? (
        <div className="grid gap-1.5" aria-live="polite">
          <div
            role="progressbar"
            aria-valuetext="Uploading images"
            aria-label="Upload progress"
            className="h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full w-1/2 animate-pulse rounded-full bg-brand" />
          </div>
          <p className="text-xs text-muted-foreground">Uploading images…</p>
        </div>
      ) : null}
    </div>
  );
}
