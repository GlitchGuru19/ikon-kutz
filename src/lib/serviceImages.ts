/**
 * Purpose: Photos attached to each service (up to 4 per service).
 * Why: Customers see examples of each service on the services list; the admin manages them.
 * Photos live in the public "portfolio" storage bucket; this table links them to services.
 */

import { supabase } from "@/lib/supabase";
import { portfolioImageUrl, removePhotoFile, uploadPhotoFile } from "@/lib/portfolio";

export interface ServiceImage {
  id: string;
  service_id: string;
  image_path: string;
}

export const MAX_SERVICE_PHOTOS = 4;

export const serviceImageUrl = portfolioImageUrl;

/** Every service photo, oldest first, grouped by service id. */
export async function getServiceImages(): Promise<Record<string, ServiceImage[]>> {
  const { data, error } = await supabase
    .from("service_images")
    .select("id, service_id, image_path")
    .order("created_at");
  if (error) throw new Error("Could not load service photos.");

  const grouped: Record<string, ServiceImage[]> = {};
  for (const row of (data ?? []) as ServiceImage[]) {
    (grouped[row.service_id] ??= []).push(row);
  }
  return grouped;
}

export async function addServiceImage(serviceId: string, file: File): Promise<void> {
  const path = await uploadPhotoFile(file);
  const { error } = await supabase.from("service_images").insert({ service_id: serviceId, image_path: path });
  if (error) {
    await removePhotoFile(path);
    throw new Error(
      error.code === "IK040"
        ? `A service can have at most ${MAX_SERVICE_PHOTOS} photos.`
        : "Could not save the photo.",
    );
  }
}

export async function deleteServiceImage(image: ServiceImage): Promise<void> {
  const { error } = await supabase.from("service_images").delete().eq("id", image.id);
  if (error) throw new Error("Could not delete the photo.");
  await removePhotoFile(image.image_path);
}
