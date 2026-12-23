/**
 * Purpose: Reads and manages the barber's "recent work" photos.
 * Why: Visitors see visible photos automatically; only the admin can add, hide or delete.
 * Images are shrunk in the browser before upload so pages stay fast on mobile data.
 */

import { supabase } from "@/lib/supabase";

export interface PortfolioItem {
  id: string;
  image_path: string;
  caption: string | null;
  is_visible: boolean;
  created_at: string;
}

const BUCKET = "portfolio";
const MAX_SIDE = 1600;

/** The public web address of a stored photo. */
export function portfolioImageUrl(path: string): string {
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Visible photos, newest first. Row level security hides hidden ones from visitors. */
export async function getPortfolio(): Promise<PortfolioItem[]> {
  const { data, error } = await supabase
    .from("portfolio_items")
    .select("id, image_path, caption, is_visible, created_at")
    .eq("is_visible", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Could not load recent work.");
  return (data ?? []) as PortfolioItem[];
}

/** Every photo including hidden ones. Only returns hidden items to the admin. */
export async function getAllPortfolio(): Promise<PortfolioItem[]> {
  const { data, error } = await supabase
    .from("portfolio_items")
    .select("id, image_path, caption, is_visible, created_at")
    .order("created_at", { ascending: false });

  if (error) throw new Error("Could not load photos.");
  return (data ?? []) as PortfolioItem[];
}

/** Shrinks a photo to at most 1600px on its longest side, as JPEG. */
export async function shrinkImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not process that photo."))),
      "image/jpeg",
      0.82,
    );
  });
}

/**
 * Shrinks and uploads one image to the public photo bucket.
 * Returns the stored file path, or throws a readable error.
 */
export async function uploadPhotoFile(file: File): Promise<string> {
  const blob = await shrinkImage(file);
  const path = `${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg" });
  if (error) throw new Error("Upload failed. Please try again.");
  return path;
}

/** Removes a stored photo file (best effort). */
export async function removePhotoFile(path: string): Promise<void> {
  await supabase.storage.from(BUCKET).remove([path]);
}

/**
 * Uploads a photo and creates its gallery entry.
 * consent must be true: the barber confirms the customer agreed to be shown.
 */
export async function addPortfolioItem(
  file: File,
  caption: string,
  consent: boolean,
): Promise<void> {
  if (!consent) throw new Error("Please confirm the customer agreed to the photo.");

  const blob = await shrinkImage(file);
  const path = `${crypto.randomUUID()}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { contentType: "image/jpeg" });
  if (uploadError) throw new Error("Upload failed. Please try again.");

  const { error: insertError } = await supabase.from("portfolio_items").insert({
    image_path: path,
    caption: caption.trim() || null,
    consent_confirmed: true,
  });

  if (insertError) {
    // Do not leave an orphan file behind.
    await supabase.storage.from(BUCKET).remove([path]);
    throw new Error("Could not save the photo.");
  }
}

export async function setPortfolioVisible(id: string, visible: boolean): Promise<void> {
  const { error } = await supabase.from("portfolio_items").update({ is_visible: visible }).eq("id", id);
  if (error) throw new Error("Could not update the photo.");
}

export async function deletePortfolioItem(item: PortfolioItem): Promise<void> {
  const { error } = await supabase.from("portfolio_items").delete().eq("id", item.id);
  if (error) throw new Error("Could not delete the photo.");
  await supabase.storage.from(BUCKET).remove([item.image_path]);
}
