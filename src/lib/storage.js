import { supabase } from "@/lib/supabase";

export const STORAGE_BUCKET = "memory-images";

const SIGNED_URL_TTL_SECONDS = 60 * 60;

/**
 * Attach short-lived signed image URLs to a list of screenshots using a
 * single batched Supabase call (instead of one request per image).
 *
 * Always signs from `fileName`: the stored `imageUrl` is a public URL that
 * does not work when the bucket is private, so it is overwritten here.
 */
export async function attachSignedImageUrls(memories) {
  if (!memories || memories.length === 0) return memories || [];

  const paths = memories.map((memory) => memory.fileName);

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);

  if (error || !data) {
    console.error("Signed URL batch error:", error?.message);
    return memories.map((memory) => ({ ...memory, imageUrl: null }));
  }

  const urlByPath = new Map(
    data.map((item) => [item.path, item.signedUrl || null])
  );

  return memories.map((memory) => ({
    ...memory,
    imageUrl: urlByPath.get(memory.fileName) || null,
  }));
}
