/**
 * Purpose: Admin screen to add and edit services and their example photos.
 * Why: The barber controls his menu and prices without touching code. Each service can
 * have up to 4 photos, shown to customers on the services list.
 */

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ImagePlus, X } from "lucide-react";

import { AdminGate } from "@/shared/AdminGate";
import { ScissorsLoader } from "@/ui/ScissorsLoader";
import { createService, getAllServices, updateService } from "@/lib/adminServices";
import {
  MAX_SERVICE_PHOTOS,
  addServiceImage,
  deleteServiceImage,
  getServiceImages,
  serviceImageUrl,
} from "@/lib/serviceImages";
import type { ServiceImage } from "@/lib/serviceImages";
import type { Service } from "@/lib/services";

interface Draft {
  name: string;
  description: string;
  price: string;
  duration: string;
  active: boolean;
}

const toDraft = (s: Service): Draft => ({
  name: s.name,
  description: s.description ?? "",
  price: String(s.price),
  duration: String(s.duration_minutes),
  active: s.is_active,
});

function ServiceCardEditor({ service, photos, onChanged, onMessage }: {
  service: Service;
  photos: ServiceImage[];
  onChanged: () => Promise<void>;
  onMessage: (message: string) => void;
}) {
  const [draft, setDraft] = useState<Draft>(toDraft(service));
  const [busy, setBusy] = useState(false);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await updateService(service.id, {
        name: draft.name,
        description: draft.description.trim() || null,
        price: Number(draft.price),
        duration_minutes: Number(draft.duration),
        is_active: draft.active,
      });
      onMessage(`${draft.name} saved.`);
      await onChanged();
    } catch (error) {
      onMessage(error instanceof Error ? error.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddPhoto(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      await addServiceImage(service.id, file);
      onMessage("Photo added.");
      await onChanged();
    } catch (error) {
      onMessage(error instanceof Error ? error.message : "Could not add the photo.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeletePhoto(photo: ServiceImage) {
    if (!window.confirm("Remove this photo?")) return;
    try {
      await deleteServiceImage(photo);
      await onChanged();
    } catch (error) {
      onMessage(error instanceof Error ? error.message : "Could not remove the photo.");
    }
  }

  return (
    <li className={`admin-service${service.is_active ? "" : " is-hidden"}`}>
      <form className="booking-fields" onSubmit={handleSave}>
        <label className="booking-field">
          <span>Name</span>
          <input value={draft.name} maxLength={80} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required />
        </label>
        <label className="booking-field">
          <span>Description</span>
          <input value={draft.description} maxLength={200} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
        </label>
        <div className="admin-service-numbers">
          <label className="booking-field">
            <span>Price (K)</span>
            <input type="number" inputMode="decimal" min="0" step="1" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} required />
          </label>
          <label className="booking-field">
            <span>Minutes</span>
            <input type="number" inputMode="numeric" min="5" max="480" step="5" value={draft.duration} onChange={(e) => setDraft({ ...draft, duration: e.target.value })} required />
          </label>
        </div>
        <label className="gallery-consent">
          <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
          <span>Show this service to customers</span>
        </label>
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving..." : "Save service"}</button>
      </form>

      <div className="admin-photo-strip" aria-label={`Photos for ${service.name}`}>
        {photos.map((photo) => (
          <div className="admin-photo" key={photo.id}>
            <img src={serviceImageUrl(photo.image_path)} alt={`${service.name} example`} loading="lazy" />
            <button type="button" aria-label="Remove photo" onClick={() => void handleDeletePhoto(photo)}>
              <X size={14} />
            </button>
          </div>
        ))}
        {photos.length < MAX_SERVICE_PHOTOS ? (
          <label className="admin-photo-add">
            <ImagePlus size={20} />
            <span>Add photo</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy}
              onChange={(e) => { void handleAddPhoto(e.currentTarget.files?.[0]); e.currentTarget.value = ""; }} />
          </label>
        ) : null}
      </div>
    </li>
  );
}

function ServicesEditor() {
  const [services, setServices] = useState<Service[]>([]);
  const [photos, setPhotos] = useState<Record<string, ServiceImage[]>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newMinutes, setNewMinutes] = useState("45");

  const load = useCallback(async () => {
    try {
      const [s, p] = await Promise.all([getAllServices(), getServiceImages()]);
      setServices(s);
      setPhotos(p);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load services.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await createService({
        name: newName,
        description: null,
        price: Number(newPrice),
        duration_minutes: Number(newMinutes),
        is_active: true,
      });
      setNewName("");
      setNewPrice("");
      setMessage("Service added.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add the service.");
    }
  }

  if (loading) return <ScissorsLoader label="Loading services..." />;

  return (
    <section>
      <h1>Services</h1>
      <p className="admin-muted">
        Edit prices and times, hide a service you no longer offer, and add up to {MAX_SERVICE_PHOTOS} example photos for each one.
      </p>

      {message ? <p className="admin-muted" role="status">{message}</p> : null}

      <h2 className="admin-subheading">Add a service</h2>
      <form className="booking-fields gallery-form" onSubmit={handleCreate}>
        <label className="booking-field"><span>Name</span>
          <input value={newName} maxLength={80} onChange={(e) => setNewName(e.target.value)} required /></label>
        <div className="admin-service-numbers">
          <label className="booking-field"><span>Price (K)</span>
            <input type="number" inputMode="decimal" min="0" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} required /></label>
          <label className="booking-field"><span>Minutes</span>
            <input type="number" inputMode="numeric" min="5" max="480" step="5" value={newMinutes} onChange={(e) => setNewMinutes(e.target.value)} required /></label>
        </div>
        <button className="button button-outline" type="submit">Add service</button>
      </form>

      <h2 className="admin-subheading">Your services</h2>
      <ul className="admin-service-list">
        {services.map((service) => (
          <ServiceCardEditor key={`${service.id}-${service.name}-${service.price}-${service.duration_minutes}-${service.is_active}`}
            service={service} photos={photos[service.id] ?? []} onChanged={load} onMessage={setMessage} />
        ))}
      </ul>
    </section>
  );
}

export function AdminServicesPage() {
  return (
    <AdminGate title="Services">
      <ServicesEditor />
    </AdminGate>
  );
}
