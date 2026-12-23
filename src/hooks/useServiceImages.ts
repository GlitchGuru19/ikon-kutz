/**
 * Purpose: Loads all service photos once for the public pages.
 * Output: A map of service id to its photos. A failure just means no photos are shown.
 */

import { useEffect, useState } from "react";
import { getServiceImages } from "@/lib/serviceImages";
import type { ServiceImage } from "@/lib/serviceImages";

export function useServiceImages() {
  const [images, setImages] = useState<Record<string, ServiceImage[]>>({});

  useEffect(() => {
    let cancelled = false;
    getServiceImages()
      .then((result) => { if (!cancelled) setImages(result); })
      .catch(() => { /* Photos are optional; never break the menu. */ });
    return () => { cancelled = true; };
  }, []);

  return images;
}
