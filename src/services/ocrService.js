// Fallback OCR using Tesseract.js.
//
// Recallio reads screenshots with Gemini vision first (see aiService.analyzeImage).
// This module is only used if that call fails, so Tesseract is imported lazily
// and the worker is created once and reused instead of per request.

let workerPromise = null;

async function getWorker() {
  if (!workerPromise) {
    workerPromise = import("tesseract.js")
      .then(({ createWorker }) => createWorker("eng"))
      .catch((error) => {
        workerPromise = null;
        throw error;
      });
  }

  return workerPromise;
}

async function resetWorker() {
  const pending = workerPromise;
  workerPromise = null;

  try {
    const worker = await pending;
    await worker?.terminate();
  } catch {
    // The worker was already unusable; nothing else to clean up.
  }
}

export async function extractTextFromImage(
  imageBuffer,
  { timeoutMs = 45000 } = {}
) {
  const worker = await getWorker();

  let timer;

  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error("OCR timed out.")),
      timeoutMs
    );
  });

  try {
    const result = await Promise.race([
      worker.recognize(imageBuffer),
      timeout,
    ]);

    return result.data.text.trim();
  } catch (error) {
    // A stuck worker would block every later request, so discard it.
    await resetWorker();
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
