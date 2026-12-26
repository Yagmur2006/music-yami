"use client";

import { useRef, useState, type DragEvent } from "react";
import { useApp } from "./AppProvider";
import { Icon } from "./icons";
import { MAX_SONGS_PER_BATCH } from "@/lib/types";

const MAX_FILE_SIZE = 30 * 1024 * 1024;
const AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac"]);
const ACCEPT = "audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac";

function hasAudioExtension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot >= 0 && AUDIO_EXTENSIONS.has(name.slice(dot).toLowerCase());
}

function fileDetails(file: File, index: number) {
  const base = file.name.replace(/\.[^.]+$/, "").replace(/_+/g, " ").trim();
  const match = base.match(/^(.+?)\s+[-–]\s+(.+)$/);
  const title = (match?.[2] ?? (base || `Song ${index + 1}`)).trim().slice(0, 80);
  const artist = (match?.[1] ?? "Unknown artist").trim().slice(0, 80);
  return { title: title || `Song ${index + 1}`, artist: artist || "Unknown artist" };
}

function readDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const objectUrl = URL.createObjectURL(file);
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const finish = (value: number) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      URL.revokeObjectURL(objectUrl);
      resolve(Number.isFinite(value) && value > 0 ? Math.min(7200, Math.round(value)) : 180);
    };
    audio.preload = "metadata";
    audio.onloadedmetadata = () => finish(audio.duration);
    audio.onerror = () => finish(180);
    timer = setTimeout(() => finish(180), 3000);
    audio.src = objectUrl;
  });
}

export default function BulkSongUpload({ onUploaded }: { onUploaded: () => void | Promise<void> }) {
  const { showToast } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState("");

  const clearInput = () => {
    if (inputRef.current) inputRef.current.value = "";
  };

  const chooseFiles = (incoming: File[]) => {
    if (uploading) return;
    setError("");
    if (!incoming.length) return;

    if (incoming.length > MAX_SONGS_PER_BATCH) {
      setFiles([]);
      setProgress({ done: 0, total: 0 });
      clearInput();
      setError(`You dropped ${incoming.length} files. The limit is ${MAX_SONGS_PER_BATCH} songs per batch. Please choose ${MAX_SONGS_PER_BATCH} or fewer.`);
      return;
    }

    const invalid = incoming.find((file) => !hasAudioExtension(file.name));
    if (invalid) {
      setFiles([]);
      clearInput();
      setError(`“${invalid.name}” is not a supported audio file. Use mp3, wav, ogg, m4a, aac or flac.`);
      return;
    }

    const tooLarge = incoming.find((file) => file.size > MAX_FILE_SIZE);
    if (tooLarge) {
      setFiles([]);
      clearInput();
      setError(`“${tooLarge.name}” is larger than 30MB. Choose smaller files.`);
      return;
    }

    const empty = incoming.find((file) => file.size === 0);
    if (empty) {
      setFiles([]);
      clearInput();
      setError(`“${empty.name}” is empty. Choose an audio file with content.`);
      return;
    }

    setFiles(incoming);
  };

  const drop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    chooseFiles(Array.from(event.dataTransfer.files));
  };

  const removeSelection = () => {
    setFiles([]);
    setError("");
    setProgress({ done: 0, total: 0 });
    clearInput();
  };

  const upload = async () => {
    if (!files.length || uploading) return;
    const batch = [...files];
    const failed: { file: File; message: string }[] = [];
    let added = 0;

    setUploading(true);
    setError("");
    setProgress({ done: 0, total: batch.length });

    // Read metadata together so a large batch does not wait three seconds per
    // file. Invalid or unreadable audio still gets the same fallback duration
    // as the single-song form.
    const prepared = await Promise.all(
      batch.map(async (file, index) => ({
        file,
        details: fileDetails(file, index),
        duration: await readDuration(file).catch(() => 180),
      })),
    );

    // Upload only to the owner's cafe API. This never reads or writes the
    // guest personal playlist stored in AppProvider. A small worker pool avoids
    // sending all 200 requests at once while still making batches practical.
    let nextIndex = 0;
    let completed = 0;
    const worker = async () => {
      while (nextIndex < prepared.length) {
        const index = nextIndex;
        nextIndex += 1;
        const { file, details, duration } = prepared[index];
        try {
          const form = new FormData();
          form.set("title", details.title);
          form.set("artist", details.artist);
          form.set("duration", String(duration));
          form.set("file", file);
          const res = await fetch("/api/manage/songs", { method: "POST", body: form });
          const result = (await res.json().catch(() => ({}))) as { error?: string };
          if (!res.ok) throw new Error(result.error ?? "Upload failed");
          added += 1;
        } catch (err) {
          failed.push({ file, message: err instanceof Error ? err.message : "Upload failed" });
        }
        completed += 1;
        setProgress({ done: completed, total: batch.length });
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, prepared.length) }, () => worker()));

    setUploading(false);
    setFiles(failed.map((item) => item.file));
    clearInput();
    setProgress({ done: 0, total: failed.length });

    if (added) {
      await onUploaded();
      showToast(`Added ${added} song${added === 1 ? "" : "s"} to your cafe playlist`);
    }

    if (failed.length) {
      const first = failed[0];
      setError(`${added} added, ${failed.length} failed. ${first.file.name}: ${first.message}${failed.length > 1 ? ` (+${failed.length - 1} more)` : ""}`);
    } else {
      setError("");
    }
  };

  return (
    <section className="glass mt-6 rounded-[2rem] p-5" aria-labelledby="bulk-upload-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="bulk-upload-title" className="text-lg font-bold">Bulk add songs</h2>
          <p className="mt-1 text-xs leading-relaxed text-cream/55">Drop multiple audio files to add them to your cafe playlist in one batch.</p>
        </div>
        <span className="glass-subtle shrink-0 rounded-full border border-white/15 px-3 py-1 text-xs font-bold text-cream/70">Max {MAX_SONGS_PER_BATCH}</span>
      </div>

      <div
        aria-label="Bulk upload drop zone"
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
        className={`mt-4 flex flex-col items-center gap-2 rounded-2xl border border-dashed px-4 py-6 text-center transition-colors ${dragging ? "border-coral bg-coral/10 backdrop-blur-md" : "glass-subtle border-white/30"}`}
      >
        <Icon name="upload" className="h-8 w-8 text-coral" />
        <p className="text-sm font-semibold">{files.length ? `${files.length} file${files.length === 1 ? "" : "s"} ready` : "Drop audio files here"}</p>
        <p className="text-xs text-cream/50">mp3, wav, m4a, ogg, aac, flac · up to 30MB each</p>
        <label className="btn-cream mt-1 cursor-pointer rounded-full px-5 py-2 text-sm font-bold">
          Choose files
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPT}
            className="hidden"
            disabled={uploading}
            aria-label="Choose audio files for bulk upload"
            onChange={(event) => chooseFiles(Array.from(event.target.files ?? []))}
          />
        </label>
      </div>
      <p className="mt-2 text-xs text-cream/50">Limit: {MAX_SONGS_PER_BATCH} songs per batch. You can run another batch after this one finishes.</p>

      {files.length > 0 && (
        <div className="glass-subtle mt-3 rounded-2xl border border-white/15 p-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">{files.length} song{files.length === 1 ? "" : "s"} selected</p>
            <button type="button" onClick={removeSelection} disabled={uploading} className="text-xs font-bold text-coral underline">Clear</button>
          </div>
          <p className="mt-1 truncate text-xs text-cream/50">
            {files.slice(0, 3).map((file) => file.name).join(", ")}{files.length > 3 ? ` +${files.length - 3} more` : ""}
          </p>
        </div>
      )}

      {error && <p role="alert" className="mt-3 rounded-xl bg-poster/25 px-3 py-2 text-sm font-medium text-cream backdrop-blur-md">{error}</p>}

      {uploading && (
        <div className="mt-4" aria-live="polite">
          <div className="flex justify-between text-xs text-cream/60">
            <span>Uploading your batch…</span>
            <span>{progress.done}/{progress.total}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-coral transition-all" style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }} />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={upload}
        disabled={!files.length || uploading}
        className="btn-primary mt-4 h-14 w-full rounded-full text-base font-bold"
      >
        {uploading
          ? `Uploading ${progress.done}/${progress.total}…`
          : files.length
            ? `Add ${files.length} song${files.length === 1 ? "" : "s"} to cafe playlist`
            : "Add songs to cafe playlist"}
      </button>
    </section>
  );
}
