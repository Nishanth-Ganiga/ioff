import { supabase } from "./supabase";

// Uploads a data-URL image to a bucket and returns its public URL. Existing http(s) URLs are returned untouched.
export async function uploadImage(bucket, folder, dataUrl) {
  if (!dataUrl || !dataUrl.startsWith("data:")) return dataUrl;
  const blob = await (await fetch(dataUrl)).blob();
  const ext = blob.type === "image/png" ? "png" : "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
