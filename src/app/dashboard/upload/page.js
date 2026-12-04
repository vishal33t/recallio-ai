"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Upload,
  X,
  Check,
  AlertCircle,
  ArrowUpRight,
  RotateCcw,
  Plus,
  Layers,
} from "lucide-react";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_BATCH_FILES = 20;
const UPLOAD_CONCURRENCY = 3;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 120000;

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// fetch() cannot report upload progress, so XMLHttpRequest is used here.
function uploadWithProgress(formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open("POST", "/api/screenshots/upload");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        // Non-JSON response
      }

      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        data,
      });
    };

    xhr.onerror = () =>
      reject(new Error("Network error. Check your connection and try again."));

    xhr.send(formData);
  });
}

function makeLocalId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function UploadPage() {
  const inputRef = useRef(null);
  const pollRef = useRef(null);
  const itemsRef = useRef([]);

  const [items, setItems] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState("");
  const [batchRunning, setBatchRunning] = useState(false);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Revoke object URLs on unmount and stop polling.
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      itemsRef.current.forEach((item) => {
        if (item.preview) URL.revokeObjectURL(item.preview);
      });
    };
  }, []);

  function updateItem(localId, patch) {
    setItems((prev) =>
      prev.map((item) =>
        item.localId === localId ? { ...item, ...patch } : item
      )
    );
  }

  function addFiles(fileList) {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const warnings = [];
    const availableSlots = Math.max(0, MAX_BATCH_FILES - itemsRef.current.length);

    if (availableSlots === 0) {
      setNotice(`Batch limit reached (max ${MAX_BATCH_FILES} images per batch).`);
      return;
    }

    const accepted = [];
    for (const file of incoming) {
      if (accepted.length >= availableSlots) {
        warnings.push(`Only the first ${MAX_BATCH_FILES} images were queued.`);
        break;
      }

      if (!ACCEPTED_TYPES.includes(file.type)) {
        warnings.push(`${file.name}: unsupported format (PNG, JPG, WEBP only).`);
        continue;
      }

      if (file.size === 0) {
        warnings.push(`${file.name}: file is empty.`);
        continue;
      }

      if (file.size > MAX_SIZE) {
        warnings.push(
          `${file.name}: ${formatSize(file.size)} exceeds the 5 MB limit.`
        );
        continue;
      }

      accepted.push({
        localId: makeLocalId(),
        file,
        preview: URL.createObjectURL(file),
        stage: "idle", // idle | uploading | processing | done | slow | duplicate | failed
        progress: 0,
        memoryId: null,
        existingId: null,
        title: null,
        category: null,
        error: "",
        startedProcessingAt: null,
      });
    }

    if (accepted.length > 0) {
      setItems((prev) => [...prev, ...accepted]);
    }

    setNotice(warnings.join(" "));
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeItem(localId) {
    setItems((prev) => {
      const target = prev.find((i) => i.localId === localId);
      if (target?.preview) URL.revokeObjectURL(target.preview);
      return prev.filter((i) => i.localId !== localId);
    });
  }

  function clearAll() {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    itemsRef.current.forEach((item) => {
      if (item.preview) URL.revokeObjectURL(item.preview);
    });
    setItems([]);
    setNotice("");
    setBatchRunning(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  // Single shared interval polls all items currently in "processing".
  useEffect(() => {
    const processingItems = items.filter(
      (i) => i.stage === "processing" && i.memoryId
    );

    if (processingItems.length === 0) {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
      return;
    }

    if (pollRef.current) return;

    pollRef.current = setInterval(async () => {
      const active = itemsRef.current.filter(
        (i) => i.stage === "processing" && i.memoryId
      );

      if (active.length === 0) {
        clearInterval(pollRef.current);
        pollRef.current = null;
        return;
      }

      await Promise.all(
        active.map(async (item) => {
          try {
            const response = await fetch(`/api/screenshots/${item.memoryId}`, {
              cache: "no-store",
            });
            if (!response.ok) return;

            const data = await response.json();

            if (data.status === "processed") {
              updateItem(item.localId, {
                stage: "done",
                title: data.title,
                category: data.category,
                error: "",
              });
            } else if (data.status === "failed") {
              updateItem(item.localId, {
                stage: "failed",
                error: data.error || "Could not extract this screenshot.",
              });
            } else if (
              item.startedProcessingAt &&
              Date.now() - item.startedProcessingAt > POLL_TIMEOUT_MS
            ) {
              updateItem(item.localId, { stage: "slow" });
            }
          } catch {
            // Transient poll failure; retry next tick.
          }
        })
      );
    }, POLL_INTERVAL_MS);
  }, [items]);

  async function uploadSingleItem(item) {
    updateItem(item.localId, {
      stage: "uploading",
      progress: 0,
      error: "",
      existingId: null,
    });

    try {
      const formData = new FormData();
      formData.append("file", item.file);

      const result = await uploadWithProgress(formData, (pct) => {
        updateItem(item.localId, { progress: pct });
      });

      if (!result.ok) {
        if (result.status === 409 && result.data?.existingId) {
          updateItem(item.localId, {
            stage: "duplicate",
            existingId: result.data.existingId,
            error: result.data?.message || "Already saved.",
          });
          return;
        }

        updateItem(item.localId, {
          stage: "failed",
          existingId: result.data?.existingId || null,
          error: result.data?.message || "Upload failed.",
        });
        return;
      }

      const memoryId = result.data?.screenshot?.id;
      updateItem(item.localId, {
        stage: "processing",
        progress: 100,
        memoryId,
        startedProcessingAt: Date.now(),
      });
    } catch (err) {
      updateItem(item.localId, {
        stage: "failed",
        error: err.message || "Network error during upload.",
      });
    }
  }

  async function handleStartBatch() {
    const queued = itemsRef.current.filter((i) => i.stage === "idle");
    if (queued.length === 0 || batchRunning) return;

    setNotice("");
    setBatchRunning(true);

    let cursor = 0;
    const workerCount = Math.min(UPLOAD_CONCURRENCY, queued.length);

    async function runWorker() {
      while (cursor < queued.length) {
        const nextIndex = cursor++;
        await uploadSingleItem(queued[nextIndex]);
      }
    }

    await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
    setBatchRunning(false);
  }

  async function handleRetryItem(item) {
    if (!item.memoryId) {
      await uploadSingleItem(item);
      return;
    }

    updateItem(item.localId, {
      stage: "processing",
      error: "",
      startedProcessingAt: Date.now(),
    });

    try {
      const response = await fetch(`/api/screenshots/${item.memoryId}/ocr`, {
        method: "POST",
      });
      const data = await response.json();

      if (!response.ok && response.status !== 409) {
        updateItem(item.localId, {
          stage: "failed",
          error: data.message || "Couldn't restart processing.",
        });
      }
    } catch {
      updateItem(item.localId, {
        stage: "failed",
        error: "Network error. Please retry.",
      });
    }
  }

  // Clipboard image paste support
  useEffect(() => {
    function onPaste(event) {
      const clipboardFiles = Array.from(event.clipboardData?.files || []);
      if (clipboardFiles.length > 0) {
        addFiles(clipboardFiles);
      }
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const counts = {
    total: items.length,
    idle: items.filter((i) => i.stage === "idle").length,
    uploading: items.filter((i) => i.stage === "uploading").length,
    processing: items.filter((i) => i.stage === "processing").length,
    done: items.filter((i) => i.stage === "done").length,
    duplicate: items.filter((i) => i.stage === "duplicate").length,
    failed: items.filter((i) => i.stage === "failed").length,
  };

  const anyActive = counts.uploading > 0 || counts.processing > 0;

  return (
    <div className="mx-auto w-full max-w-4xl py-2">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#DDD9D0] pb-5 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E04F26]">
            PARALLEL INGESTION PIPELINE
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
            Batch Capture Memories
          </h1>
          <p className="mt-1 text-sm text-[#63625C]">
            Select, drop, or paste multiple screenshots at once. Recallio
            uploads in parallel and extracts them simultaneously.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={items.length >= MAX_BATCH_FILES}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DDD9D0] bg-white px-3 py-2 font-mono text-xs font-semibold text-[#141413] transition hover:border-[#141413] disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5 text-[#E04F26]" />
              ADD MORE
            </button>
            <button
              type="button"
              onClick={clearAll}
              disabled={batchRunning}
              className="rounded-md border border-[#DDD9D0] bg-white px-3 py-2 font-mono text-xs font-medium text-[#63625C] transition hover:border-[#C8372D] hover:text-[#C8372D] disabled:opacity-40"
            >
              CLEAR
            </button>
          </div>
        )}
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        className={`rounded-xl border-2 border-dashed bg-white p-6 text-center transition ${
          dragging
            ? "border-[#E04F26] bg-[#E04F26]/5"
            : "border-[#D5D1C7] hover:border-[#141413]/40"
        } ${items.length > 0 ? "py-6" : "py-14"}`}
      >
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-[#DDD9D0] bg-[#F4F2ED] text-[#E04F26]">
          <Upload size={20} />
        </div>

        <p className="mt-3 font-semibold text-[#141413]">
          {items.length > 0
            ? "Drop or paste more screenshots to add to queue"
            : "Drag multiple screenshots here"}
        </p>

        <p className="mt-1 text-xs text-[#63625C]">
          Or select up to {MAX_BATCH_FILES} images at once (also supports{" "}
          <kbd className="rounded border border-[#DDD9D0] bg-[#F4F2ED] px-1 py-0.5 font-mono text-[10px]">
            Ctrl+V
          </kbd>{" "}
          paste)
        </p>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-4 rounded-md bg-[#141413] px-4 py-2 font-mono text-xs font-semibold text-[#F4F2ED] transition hover:bg-[#E04F26]"
        >
          SELECT IMAGES
        </button>

        <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-[#8E8C84]">
          PNG, JPG OR WEBP · MAX 5 MB EACH · UP TO {MAX_BATCH_FILES} PER BATCH
        </p>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => addFiles(event.target.files)}
        />
      </div>

      {/* Validation Warning Banner */}
      {notice && (
        <div
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#B45309]/30 bg-[#B45309]/10 px-4 py-3 text-xs text-[#B45309]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Batch Queue & Live Extraction Cards */}
      {items.length > 0 && (
        <div className="mt-6 space-y-4">
          {/* Batch Telemetry Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDD9D0] bg-[#181816] px-4 py-3 text-[#F4F2ED]">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#E04F26]">
                <Layers className="h-3.5 w-3.5" />
                QUEUE ({counts.total})
              </span>
              {counts.uploading > 0 && (
                <span className="text-[#D5D1C7]">
                  UPLOADING: {counts.uploading}
                </span>
              )}
              {counts.processing > 0 && (
                <span className="text-[#FBBF24]">
                  EXTRACTING: {counts.processing}
                </span>
              )}
              <span className="text-[#2DD4BF]">SAVED: {counts.done}</span>
              {counts.duplicate > 0 && (
                <span className="text-[#9A9890]">
                  DUPLICATES: {counts.duplicate}
                </span>
              )}
              {counts.failed > 0 && (
                <span className="text-[#F87171]">FAILED: {counts.failed}</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {counts.idle > 0 && (
                <button
                  type="button"
                  onClick={handleStartBatch}
                  disabled={batchRunning}
                  className="rounded-md bg-[#E04F26] px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#c9421c] disabled:opacity-50"
                >
                  {batchRunning
                    ? "UPLOADING…"
                    : `UPLOAD & ANALYZE (${counts.idle})`}
                </button>
              )}

              {!anyActive && counts.idle === 0 && counts.done > 0 && (
                <Link
                  href="/dashboard/memories"
                  className="inline-flex items-center gap-1 rounded-md bg-[#F4F2ED] px-3 py-1.5 font-mono text-xs font-semibold text-[#141413] transition hover:bg-white"
                >
                  VIEW VAULT
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>

          {/* Item Cards */}
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <div
                key={item.localId}
                className="flex gap-3.5 rounded-xl border border-[#DDD9D0] bg-white p-3.5"
              >
                {/* Thumbnail */}
                <img
                  src={item.preview}
                  alt={item.file.name}
                  className="h-20 w-20 shrink-0 rounded-md border border-[#E0DDD4] bg-[#ECE9E1] object-cover"
                />

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-[#141413]">
                        {item.title || item.file.name}
                      </p>

                      {item.stage === "idle" && (
                        <button
                          type="button"
                          onClick={() => removeItem(item.localId)}
                          className="rounded p-0.5 text-[#9A9890] hover:bg-[#F4F2ED] hover:text-[#C8372D]"
                          aria-label={`Remove ${item.file.name}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="mt-0.5 font-mono text-[10px] text-[#8E8C84]">
                      {formatSize(item.file.size)}
                      {item.category ? ` · ${item.category.toUpperCase()}` : ""}
                    </p>
                  </div>

                  {/* Stage Status */}
                  <div className="mt-2.5">
                    {item.stage === "idle" && (
                      <span className="rounded bg-[#ECE9E1] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#63625C]">
                        READY TO UPLOAD
                      </span>
                    )}

                    {item.stage === "uploading" && (
                      <div>
                        <div className="mb-1 flex justify-between font-mono text-[10px] text-[#141413]">
                          <span>UPLOADING…</span>
                          <span>{item.progress}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-[#ECE9E1]">
                          <div
                            className="h-full bg-[#E04F26] transition-all"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {item.stage === "processing" && (
                      <div className="inline-flex items-center gap-1.5 rounded bg-[#181816] px-2 py-1 font-mono text-[10px] font-semibold text-[#E04F26]">
                        <span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-[#E04F26] border-t-transparent" />
                        AI EXTRACTING…
                      </div>
                    )}

                    {item.stage === "done" && item.memoryId && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded bg-[#0F766E]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0F766E]">
                          <Check className="h-3 w-3" />
                          SAVED
                        </span>
                        <Link
                          href={`/dashboard/memories/${item.memoryId}`}
                          className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#141413] hover:text-[#E04F26]"
                        >
                          INSPECT
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    )}

                    {item.stage === "duplicate" && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-[#B45309]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#B45309]">
                          ALREADY SAVED
                        </span>
                        {item.existingId && (
                          <Link
                            href={`/dashboard/memories/${item.existingId}`}
                            className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#141413] hover:text-[#E04F26]"
                          >
                            VIEW EXISTING
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        )}
                      </div>
                    )}

                    {item.stage === "slow" && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-[#B45309]">
                          PROCESSING IN BACKGROUND
                        </span>
                        <Link
                          href="/dashboard/memories"
                          className="font-mono text-[10px] font-semibold text-[#141413] underline"
                        >
                          VAULT →
                        </Link>
                      </div>
                    )}

                    {item.stage === "failed" && (
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="truncate font-mono text-[10px] text-[#C8372D]"
                          title={item.error}
                        >
                          {item.error || "Failed"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRetryItem(item)}
                          className="inline-flex shrink-0 items-center gap-1 rounded border border-[#C8372D]/40 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#C8372D] hover:bg-[#C8372D] hover:text-white"
                        >
                          <RotateCcw className="h-2.5 w-2.5" />
                          RETRY
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {anyActive && (
            <p className="text-center font-mono text-[11px] text-[#63625C]">
              Extraction runs simultaneously in the background — you can safely
              navigate to your Vault anytime.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
