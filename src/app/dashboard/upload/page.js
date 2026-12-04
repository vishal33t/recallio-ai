"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Upload, X, Check } from "lucide-react";

const MAX_SIZE = 5 * 1024 * 1024;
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
        // Non-JSON response; fall through with empty data.
      }

      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        data,
      });
    };

    xhr.onerror = () =>
      reject(
        new Error("Network error. Check your connection and try again.")
      );

    xhr.send(formData);
  });
}

export default function UploadPage() {
  const inputRef = useRef(null);
  const pollRef = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [dragging, setDragging] = useState(false);

  // idle | uploading | processing | done | slow | failed
  const [stage, setStage] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [existingId, setExistingId] = useState(null);
  const [memory, setMemory] = useState(null);

  // Stop polling when leaving the page.
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // Release the preview object URL when it changes or on unmount.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function stopPolling() {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }

  function reset() {
    stopPolling();
    setFile(null);
    setPreview("");
    setStage("idle");
    setProgress(0);
    setError("");
    setExistingId(null);
    setMemory(null);

    if (inputRef.current) inputRef.current.value = "";
  }

  function selectFile(selected) {
    if (!selected) return;

    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setError("Only PNG, JPG and WEBP images are supported.");
      return;
    }

    if (selected.size > MAX_SIZE) {
      setError(
        `That image is ${formatSize(selected.size)}. The limit is 5 MB.`
      );
      return;
    }

    setError("");
    setExistingId(null);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  function startPolling(id) {
    stopPolling();

    const startedAt = Date.now();

    pollRef.current = setInterval(async () => {
      try {
        const response = await fetch(`/api/screenshots/${id}`, {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();

        if (data.status === "processed") {
          stopPolling();
          setMemory({ id, title: data.title, category: data.category });
          setStage("done");
        } else if (data.status === "failed") {
          stopPolling();
          setError(data.error || "We couldn't process this screenshot.");
          setStage("failed");
        } else if (Date.now() - startedAt > POLL_TIMEOUT_MS) {
          stopPolling();
          setStage("slow");
        }
      } catch {
        // A single failed poll is fine; the next tick will retry.
      }
    }, POLL_INTERVAL_MS);
  }

  async function handleUpload() {
    if (!file) return;

    setError("");
    setExistingId(null);
    setProgress(0);
    setStage("uploading");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const result = await uploadWithProgress(formData, setProgress);

      if (!result.ok) {
        setError(result.data?.message || "Upload failed. Please try again.");
        setExistingId(result.data?.existingId || null);
        setStage("failed");
        return;
      }

      const id = result.data?.screenshot?.id;

      setMemory({ id, title: null, category: null });
      setStage("processing");
      startPolling(id);
    } catch (uploadError) {
      setError(uploadError.message);
      setStage("failed");
    }
  }

  async function handleRetry() {
    if (!memory?.id) {
      reset();
      return;
    }

    setError("");
    setStage("processing");

    try {
      const response = await fetch(`/api/screenshots/${memory.id}/ocr`, {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok && response.status !== 409) {
        setError(data.message || "Couldn't restart processing.");
        setStage("failed");
        return;
      }

      startPolling(memory.id);
    } catch {
      setError("Network error. Check your connection and try again.");
      setStage("failed");
    }
  }

  const busy = stage === "uploading" || stage === "processing";

  return (
    <div className="mx-auto w-full max-w-2xl py-4">
      <div className="mb-6">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E04F26]">
          INGESTION PIPELINE
        </span>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#141413]">
          Save a new memory
        </h1>

        <p className="mt-1 text-sm text-[#63625C]">
          Upload a screenshot. Recallio reads it with Vision AI &amp; OCR,
          extracts deadlines, and indexes it for semantic recall.
        </p>
      </div>

      <div className="rounded-xl border border-[#DDD9D0] bg-white p-6 shadow-xs">
        {/* Drop zone */}
        {!file && (
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              selectFile(event.dataTransfer.files?.[0]);
            }}
            className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-14 text-center transition ${
              dragging
                ? "border-[#E04F26] bg-[#E04F26]/5"
                : "border-[#D5D1C7] bg-[#F4F2ED]/40 hover:border-[#141413]/40"
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#DDD9D0] bg-white text-[#E04F26]">
              <Upload size={20} />
            </div>

            <p className="mt-4 font-semibold text-[#141413]">
              Drag a screenshot here
            </p>

            <p className="mt-1 text-sm text-[#63625C]">
              or choose a file from your device
            </p>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-5 rounded-md bg-[#141413] px-4 py-2 font-mono text-xs font-semibold text-[#F4F2ED] transition hover:bg-[#E04F26]"
            >
              CHOOSE IMAGE
            </button>

            <p className="mt-4 font-mono text-[11px] text-[#8E8C84]">
              PNG, JPG OR WEBP · MAX 5 MB
            </p>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => selectFile(event.target.files?.[0])}
        />

        {/* Selected file */}
        {file && (
          <div>
            <div className="flex items-start gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Screenshot preview"
                className="h-28 w-28 shrink-0 rounded-lg border object-cover"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{file.name}</p>

                <p className="mt-1 text-sm text-gray-500">
                  {formatSize(file.size)}
                </p>

                {stage === "idle" && (
                  <button
                    type="button"
                    onClick={reset}
                    className="mt-3 inline-flex items-center gap-1 text-sm text-gray-500 transition hover:text-gray-900"
                  >
                    <X size={14} /> Remove
                  </button>
                )}
              </div>
            </div>

            {/* Upload progress (real, from the network) */}
            {stage === "uploading" && (
              <div className="mt-6" role="status">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Uploading…</span>
                  <span className="text-gray-500">{progress}%</span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#ECE9E1]">
                  <div
                    className="h-full rounded-full bg-[#E04F26] transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Processing (status comes from the server) */}
            {stage === "processing" && (
              <div
                className="mt-6 flex items-start gap-3 rounded-lg border border-[#DDD9D0] bg-[#181816] p-4 text-[#F4F2ED]"
                role="status"
              >
                <div className="mt-0.5 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#E04F26] border-t-transparent" />

                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#E04F26]">
                    Recallio AI Parsing Screenshot…
                  </p>

                  <p className="mt-1 text-xs text-[#D5D1C7]">
                    You can leave this page. Extraction, vector indexing, and
                    deadline detection continue in the background.
                  </p>
                </div>
              </div>
            )}

            {/* Done */}
            {stage === "done" && memory && (
              <div
                className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4"
                role="status"
              >
                <div className="flex items-center gap-2 text-green-800">
                  <Check size={16} />
                  <p className="text-sm font-medium">Memory saved</p>
                </div>

                <p className="mt-2 text-sm text-green-900">
                  {memory.title || "Untitled memory"}
                  {memory.category ? (
                    <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs capitalize text-green-800">
                      {memory.category}
                    </span>
                  ) : null}
                </p>

                <div className="mt-4 flex gap-3">
                  <Link
                    href={`/dashboard/memories/${memory.id}`}
                    className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700"
                  >
                    View memory
                  </Link>

                  <button
                    type="button"
                    onClick={reset}
                    className="rounded-lg border bg-white px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
                  >
                    Upload another
                  </button>
                </div>
              </div>
            )}

            {/* Taking long */}
            {stage === "slow" && (
              <div
                className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4"
                role="status"
              >
                <p className="text-sm font-medium text-amber-900">
                  This is taking longer than usual
                </p>

                <p className="mt-1 text-sm text-amber-800">
                  Processing is still running in the background. Check your
                  memories in a minute.
                </p>

                <div className="mt-4 flex gap-3">
                  <Link
                    href="/dashboard/memories"
                    className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700"
                  >
                    Go to memories
                  </Link>

                  <button
                    type="button"
                    onClick={reset}
                    className="rounded-lg border bg-white px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
                  >
                    Upload another
                  </button>
                </div>
              </div>
            )}

            {/* Idle: primary action */}
            {stage === "idle" && (
              <button
                type="button"
                onClick={handleUpload}
                className="mt-6 w-full rounded-md bg-[#E04F26] px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#c9421c]"
              >
                Save &amp; Analyze with Recallio
              </button>
            )}
          </div>
        )}

        {/* Errors */}
        {error && stage !== "done" && (
          <div
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4"
            role="alert"
          >
            <p className="text-sm font-medium text-red-800">{error}</p>

            <div className="mt-3 flex flex-wrap gap-3">
              {existingId && (
                <Link
                  href={`/dashboard/memories/${existingId}`}
                  className="rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-gray-700"
                >
                  View existing memory
                </Link>
              )}

              {stage === "failed" && memory?.id && (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100"
                >
                  Retry processing
                </button>
              )}

              {stage === "failed" && !memory?.id && file && (
                <button
                  type="button"
                  onClick={handleUpload}
                  className="rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100"
                >
                  Try again
                </button>
              )}

              {(stage === "failed" || stage === "idle") && file && !busy && (
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-lg border bg-white px-3 py-2 text-sm font-medium transition hover:bg-gray-50"
                >
                  Choose another image
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
