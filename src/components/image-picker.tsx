"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const NOT_AN_IMAGE = "This file is not a valid image.";

/** Checks the file's content, not its name: the bytes must be JPEG, PNG or WebP, and the picture must decode. */
async function isRealImage(file: File): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const ascii = (from: number, to: number) => String.fromCharCode(...head.slice(from, to));
  const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => head[index] === byte);
  const webp = ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
  if (!jpeg && !png && !webp) return false;
  try {
    const bitmap = await createImageBitmap(file);
    const ok = bitmap.width > 0 && bitmap.height > 0;
    bitmap.close();
    return ok;
  } catch {
    return false;
  }
}

interface Picked {
  id: string;
  name: string;
  dataUrl: string;
}

/**
 * Files travel to the server as data URLs inside a Server Action —
 * no separate upload endpoint is needed while files stay small.
 */
export function ImagePicker({
  label,
  min,
  max,
  onChange,
  onPreview,
  initialInputs = [],
}: {
  initialInputs?: string[];
  label: string;
  min: number;
  max: number;
  onChange?: (count: number) => void;
  onPreview?: (src: string | null) => void;
}) {
  const [items, setItems] = useState<Picked[]>(() => initialInputs.slice(0, max).map((dataUrl, index) => ({ id: `restored-${index}`, name: `Reference ${index + 1}`, dataUrl })));
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const update = useCallback((next: Picked[]) => {
    setItems(next);
    onChange?.(next.length);
    onPreview?.(next[0]?.dataUrl ?? null);
  }, [onChange, onPreview]);

  const handleFiles = useCallback(async (files: FileList | File[] | null) => {
    if (!files?.length) return;
    setError(null);
    const room = max - items.length;
    if (room <= 0) { setError(max === 1 ? "Only 1 reference photo. Remove it to add another." : `Up to ${max} reference photos. Remove one to add another.`); return; }
    const accepted: Picked[] = [];

    for (const file of Array.from(files).slice(0, room)) {
      if (!ACCEPTED.includes(file.type)) {
        setError("Only JPEG, PNG and WebP are supported.");
        continue;
      }
      if (file.size > MAX_BYTES) {
        setError(`${file.name}: file is larger than 10 MB.`);
        continue;
      }
      if (!(await isRealImage(file))) {
        setError(NOT_AN_IMAGE);
        continue;
      }
      accepted.push({
        id: crypto.randomUUID(),
        name: file.name,
        dataUrl: await readAsDataUrl(file),
      });
    }

    if (files.length > room) setError(max === 1 ? "Only 1 reference photo. Remove it to add another." : `Up to ${max} reference photos. Remove one to add another.`);
    if (accepted.length) update([...items, ...accepted]);
    if (inputRef.current) inputRef.current.value = "";
  }, [items, max, update]);

  useEffect(() => {
    function paste(event: ClipboardEvent) {
      const files=Array.from(event.clipboardData?.items ?? []).filter(item=>item.kind==='file' && item.type.startsWith('image/')).map(item=>item.getAsFile()).filter((file): file is File=>file!==null);
      if(!files.length)return;
      event.preventDefault();
      void handleFiles(files);
    }
    window.addEventListener('paste',paste);
    return ()=>window.removeEventListener('paste',paste);
  }, [handleFiles]);

  return (
    <div className="flex flex-col gap-2">
      <span className="label">
        {label}
        {min > 0 && <span className="text-danger"> *</span>}
      </span>

      <div className="flex flex-wrap gap-3">
        {items.map((item) => (
          <div key={item.id} className="relative">
            <input type="hidden" name="inputs" value={item.dataUrl} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.dataUrl}
              alt={item.name}
              className="h-24 w-24 rounded-xl border border-line object-cover"
            />
            <button
              type="button"
              onClick={() => {
                setError(null);
                update(items.filter((candidate) => candidate.id !== item.id));
              }}
              aria-label={`Remove ${item.name}`}
              className="image-remove absolute -right-3 -top-3 flex h-8 w-8 items-center justify-center rounded-full bg-ink text-paper before:absolute before:-inset-1.5 before:content-['']"
            >
              ×
            </button>
          </div>
        ))}

        {items.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="ws-upload flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line text-sm text-ink-muted transition hover:border-accent hover:text-ink"
          >
            <span className="text-xl leading-none">+</span>
            Add reference
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(",")}
        multiple={max > 1}
        className="hidden"
        onChange={(event) => void handleFiles(event.target.files)}
      />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <p className="hint">
        {max === 1 ? "One photo" : `Up to ${max} photos`}, JPEG, PNG or WebP, max
        10 MB each. You can also paste a photo with Ctrl+V (⌘V on Mac).
      </p>
    </div>
  );
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the file"));
    reader.readAsDataURL(file);
  });
}
