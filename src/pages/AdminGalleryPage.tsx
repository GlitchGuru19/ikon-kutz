/**
 * Purpose: Admin screen for the "Recent work" gallery.
 * Why: The barber adds photos from his phone; they appear on the home page automatically.
 * He must confirm the customer agreed to the photo, which is saved with it.
 */

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Eye, EyeOff, Trash2 } from "lucide-react";

import { AdminGate } from "@/shared/AdminGate";
import { ScissorsLoader } from "@/ui/ScissorsLoader";
import {
  addPortfolioItem,
  deletePortfolioItem,
  getAllPortfolio,
  portfolioImageUrl,
  setPortfolioVisible,
} from "@/lib/portfolio";
import type { PortfolioItem } from "@/lib/portfolio";

function GalleryManager() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      setItems(await getAllPortfolio());
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load photos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;

    setBusy(true);
    setMessage("");
    try {
      await addPortfolioItem(file, caption, consent);
      setFile(null);
      setCaption("");
      setConsent(false);
      (event.target as HTMLFormElement).reset();
      setMessage("Photo added. It is now on the home page.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add the photo.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle(item: PortfolioItem) {
    try {
      await setPortfolioVisible(item.id, !item.is_visible);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update the photo.");
    }
  }

  async function handleDelete(item: PortfolioItem) {
    if (!window.confirm("Delete this photo for good?")) return;
    try {
      await deletePortfolioItem(item);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete the photo.");
    }
  }

  return (
    <section>
      <h1>Recent work</h1>
      <p className="admin-muted">
        Photos you add appear on the home page straight away. With none added, the
        section stays hidden.
      </p>

      <form className="booking-fields gallery-form" onSubmit={handleUpload}>
        <label className="booking-field" htmlFor="gallery-file">
          <span>Photo</span>
          <input
            id="gallery-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.currentTarget.files?.[0] ?? null)}
            required
          />
        </label>

        <label className="booking-field" htmlFor="gallery-caption">
          <span>Short caption (optional)</span>
          <input
            id="gallery-caption"
            type="text"
            maxLength={120}
            placeholder="e.g. Skin fade"
            value={caption}
            onChange={(e) => setCaption(e.currentTarget.value)}
          />
        </label>

        <label className="gallery-consent">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.currentTarget.checked)}
          />
          <span>The customer agreed to this photo being shown on the website.</span>
        </label>

        {message ? <p className="admin-muted" role="status">{message}</p> : null}

        <button className="button button-primary" type="submit" disabled={busy || !file || !consent}>
          {busy ? "Uploading..." : "Add photo"}
        </button>
      </form>

      {loading ? (
        <ScissorsLoader label="Loading photos..." />
      ) : items.length === 0 ? (
        <p className="admin-muted">No photos yet.</p>
      ) : (
        <ul className="work-grid admin-gallery">
          {items.map((item) => (
            <li key={item.id} className={item.is_visible ? "" : "is-hidden"}>
              <img src={portfolioImageUrl(item.image_path)} alt={item.caption ?? "Haircut"} loading="lazy" />
              <span>{item.caption ?? ""}{item.is_visible ? "" : " (hidden)"}</span>
              <div className="admin-actions">
                <button className="button button-outline" type="button" onClick={() => void handleToggle(item)}>
                  {item.is_visible ? <EyeOff size={16} /> : <Eye size={16} />}
                  {item.is_visible ? "Hide" : "Show"}
                </button>
                <button className="button button-outline admin-cancel" type="button" onClick={() => void handleDelete(item)}>
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AdminGalleryPage() {
  return (
    <AdminGate title="Recent work">
      <GalleryManager />
    </AdminGate>
  );
}
