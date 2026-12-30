"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Chevron, Close } from "@/components/ui/icons";
import { removeListingPhoto, uploadListingPhoto } from "@/lib/listingPhotos/actions";
import { compressPhoto } from "@/lib/listingPhotos/compress";
import { MAX_PHOTOS, MIN_PHOTOS, moveItem, type SubmittedPhoto } from "@/lib/listingPhotos/rules";

/** A photo on the form. `path` arrives once it is safely stored. */
export type FormPhoto = {
  key: string;
  preview: string;
  alt: string;
  path?: string;
  error?: string;
};

export const readyPhotos = (photos: FormPhoto[]): SubmittedPhoto[] =>
  photos.flatMap((p) => (p.path ? [{ path: p.path, alt: p.alt }] : []));

const iconBtn =
  "grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-surface-raised text-primary hover:border-accent disabled:opacity-40";

export function PhotoUploader({
  submission,
  photos,
  onChange,
}: {
  submission: string;
  photos: FormPhoto[];
  onChange: (update: (photos: FormPhoto[]) => FormPhoto[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");
  const ready = readyPhotos(photos).length;

  // Dropping a file beside the box would otherwise replace the page and lose the form.
  useEffect(() => {
    const stop = (e: DragEvent) => e.preventDefault();
    window.addEventListener("dragover", stop);
    window.addEventListener("drop", stop);
    return () => {
      window.removeEventListener("dragover", stop);
      window.removeEventListener("drop", stop);
    };
  }, []);

  async function add(files: FileList | null) {
    const room = MAX_PHOTOS - photos.length;
    const chosen = [...(files ?? [])].filter((f) => f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name));
    if (chosen.length === 0) return;
    setNote(chosen.length > room ? `You can add up to ${MAX_PHOTOS} photos, so some were left out.` : "");

    const added = chosen.slice(0, room).map((file) => ({
      file,
      photo: { key: crypto.randomUUID(), preview: URL.createObjectURL(file), alt: "" } as FormPhoto,
    }));
    onChange((list) => [...list, ...added.map((a) => a.photo)]);

    // One at a time: kinder to a phone's memory and connection.
    for (const { file, photo } of added) {
      let result: Partial<FormPhoto>;
      try {
        const body = new FormData();
        body.set("submission", submission);
        body.set("file", new File([await compressPhoto(file)], "photo.jpg", { type: "image/jpeg" }));
        const res = await uploadListingPhoto(body);
        result = res.ok ? { path: res.path } : { error: res.error };
      } catch {
        result = { error: "We couldn't upload this photo. Try a JPG or PNG." };
      }
      onChange((list) => list.map((p) => (p.key === photo.key ? { ...p, ...result } : p)));
    }
  }

  function remove(photo: FormPhoto) {
    URL.revokeObjectURL(photo.preview);
    onChange((list) => list.filter((p) => p.key !== photo.key));
    if (photo.path) void removeListingPhoto(submission, photo.path);
  }

  return (
    <section aria-labelledby="photos-title">
      <h2 id="photos-title" className="text-sm font-semibold text-primary">
        Photos
      </h2>
      <p className="mt-1 text-xs text-ink-soft">
        A listing needs at least {MIN_PHOTOS} photos before it goes live. Use your own, taken at the
        property. The first one is the cover.
      </p>

      <div
        onDrop={(e) => {
          e.preventDefault();
          void add(e.dataTransfer.files);
        }}
        onDragOver={(e) => e.preventDefault()}
        className="mt-3 rounded-xl border border-dashed border-line-strong bg-surface px-5 py-6 text-center"
      >
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={photos.length >= MAX_PHOTOS}
          className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface-raised px-5 py-2.5 text-sm font-semibold text-primary hover:border-accent disabled:opacity-50"
        >
          <Camera className="h-4 w-4 text-accent" />
          Add photos
        </button>
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple
          aria-label="Choose photos"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            void add(e.target.files);
            e.target.value = "";
          }}
        />
        <p role="status" className="mt-2 text-xs text-ink-soft">
          {ready} added, {MIN_PHOTOS} needed{photos.length > ready && !photos.some((p) => p.error) ? ", uploading…" : ""}
        </p>
        {note && <p className="mt-1 text-xs text-warning">{note}</p>}
      </div>

      {photos.length > 0 && (
        <ol className="mt-4 space-y-3">
          {photos.map((p, i) => (
            <li key={p.key} className="flex gap-3 rounded-xl border border-line bg-surface-raised p-3">
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                {/* A local preview of the lister's own file, so next/image has nothing to add. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.preview} alt="" className="h-full w-full object-cover" />
                {i === 0 && (
                  <span className="absolute bottom-1 left-1 rounded bg-ink-black px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    Cover
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <label className="block text-xs text-ink-soft">
                  What does photo {i + 1} show?
                  <input
                    value={p.alt}
                    maxLength={160}
                    placeholder="e.g. Kitchen with island and garden view"
                    onChange={(e) =>
                      onChange((list) => list.map((x) => (x.key === p.key ? { ...x, alt: e.target.value } : x)))
                    }
                    className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-primary focus:border-accent focus:outline-none"
                  />
                </label>
                {p.error ? (
                  <p role="alert" className="mt-1 text-xs text-danger">{p.error}</p>
                ) : (
                  !p.path && <p className="mt-1 text-xs text-ink-soft">Uploading…</p>
                )}
                <div className="mt-2 flex gap-2">
                  <button type="button" className={iconBtn} disabled={i === 0} aria-label={`Move photo ${i + 1} up`} onClick={() => onChange((l) => moveItem(l, i, i - 1))}>
                    <Chevron className="h-4 w-4 rotate-180" />
                  </button>
                  <button type="button" className={iconBtn} disabled={i === photos.length - 1} aria-label={`Move photo ${i + 1} down`} onClick={() => onChange((l) => moveItem(l, i, i + 1))}>
                    <Chevron className="h-4 w-4" />
                  </button>
                  <button type="button" className={iconBtn} aria-label={`Remove photo ${i + 1}`} onClick={() => remove(p)}>
                    <Close className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
