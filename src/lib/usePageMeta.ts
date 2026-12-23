/**
 * Purpose: Sets the browser tab title and meta description for the current page.
 * Why: Each route should have its own title and description for tabs, history and sharing.
 */

import { useEffect } from "react";

export function usePageMeta(title: string, description: string): void {
  useEffect(() => {
    document.title = title;

    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.name = "description";
      document.head.appendChild(tag);
    }
    tag.content = description;
  }, [title, description]);
}
