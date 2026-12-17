/**
 * AdminDashboardPage
 * Admin interface for managing services, time slots, and viewing all appointments.
 * Allows admins to create, update, delete, and lock/unlock services and slots.
 */

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "@/api/services";
import {
  getSlots,
  createSlot,
  updateSlot,
  lockSlot,
  unlockSlot,
  deleteSlot,
} from "@/api/slots";
import { getAllAppointments } from "@/api/appointments";
import { SectionHeader } from "@/ui/SectionHeader";
import { StatCard } from "@/ui/StatCard";
import { ServiceEditorForm } from "@/forms/ServiceEditorForm";
import { SlotEditorForm } from "@/forms/SlotEditorForm";
import { AppointmentCard } from "@/ui/AppointmentCard";
import { EmptyState } from "@/ui/EmptyState";
import { formatCurrency, getFriendlyError } from "@/lib/utils";
import type { Service, Slot } from "@/types";

export function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editingSlot, setEditingSlot] = useState<Slot | null>(null);

  const servicesQuery = useQuery({
    queryKey: ["services"],
    queryFn: () => getServices(),
  });

  const slotsQuery = useQuery({
    queryKey: ["slots", "admin"],
    queryFn: () => getSlots(),
  });

  const appointmentsQuery = useQuery({
    queryKey: ["appointments", "admin"],
    queryFn: () => getAllAppointments(),
  });

  const createServiceMutation = useMutation({
    mutationFn: createService,
    onSuccess: () => {
      toast.success("Service created");
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
    onError: (error) => toast.error(getFriendlyError(error, "Could not create service")),
  });

  const updateServiceMutation = useMutation({
    mutationFn: ({ id, values }: { id: number; values: Parameters<typeof createService>[0] }) =>
      updateService(id, values),
    onSuccess: () => {
      toast.success("Service updated");
      setEditingService(null);
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
    onError: (error) => toast.error(getFriendlyError(error, "Could not update service")),
  });

  const deleteServiceMutation = useMutation({
    mutationFn: deleteService,
    onSuccess: () => {
      toast.success("Service deleted");
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
    onError: (error) => toast.error(getFriendlyError(error, "Could not delete service")),
  });

  const createSlotMutation = useMutation({
    mutationFn: createSlot,
    onSuccess: () => {
      toast.success("Slot created");
      queryClient.invalidateQueries({ queryKey: ["slots"] });
    },
    onError: (error) => toast.error(getFriendlyError(error, "Could not create slot")),
  });

  const updateSlotMutation = useMutation({
    mutationFn: ({ id, values }: { id: number; values: Parameters<typeof createSlot>[0] }) =>
      updateSlot(id, values),
    onSuccess: () => {
      toast.success("Slot updated");
      setEditingSlot(null);
      queryClient.invalidateQueries({ queryKey: ["slots"] });
    },
    onError: (error) => toast.error(getFriendlyError(error, "Could not update slot")),
  });

  const lockSlotMutation = useMutation({
    mutationFn: lockSlot,
    onSuccess: () => {
      toast.success("Slot locked");
      queryClient.invalidateQueries({ queryKey: ["slots"] });
    },
    onError: (error) => toast.error(getFriendlyError(error, "Could not lock slot")),
  });

  const unlockSlotMutation = useMutation({
    mutationFn: unlockSlot,
    onSuccess: () => {
      toast.success("Slot unlocked");
      queryClient.invalidateQueries({ queryKey: ["slots"] });
    },
    onError: (error) => toast.error(getFriendlyError(error, "Could not unlock slot")),
  });

  const deleteSlotMutation = useMutation({
    mutationFn: deleteSlot,
    onSuccess: () => {
      toast.success("Slot deleted");
      queryClient.invalidateQueries({ queryKey: ["slots"] });
    },
    onError: (error) => toast.error(getFriendlyError(error, "Could not delete slot")),
  });

  const stats = useMemo(() => {
    const services = servicesQuery.data?.data ?? [];
    const slots = slotsQuery.data?.data ?? [];
    const appointments = appointmentsQuery.data?.data ?? [];

    const revenue = appointments
      .filter((appointment) => appointment.status === "confirmed")
      .reduce((sum, appointment) => sum + appointment.price, 0);

    return {
      services: services.length,
      slots: slots.length,
      openSlots: slots.filter((slot) => !slot.isBooked && !slot.isLocked).length,
      appointments: appointments.length,
      revenue,
    };
  }, [appointmentsQuery.data, servicesQuery.data, slotsQuery.data]);

  return (
    <section className="container section admin-page">
      <SectionHeader
        eyebrow="Admin"
        title="IkonKutz control center"
        subtitle="Create services, manage slots, and review every appointment in the system."
      />

      <div className="stats-grid">
        <StatCard label="Services" value={stats.services} />
        <StatCard label="All slots" value={stats.slots} />
        <StatCard label="Open slots" value={stats.openSlots} />
        <StatCard label="Appointments" value={stats.appointments} />
        <StatCard label="Confirmed revenue" value={formatCurrency(stats.revenue)} />
      </div>

      <div className="admin-grid">
        <ServiceEditorForm
          service={editingService}
          isSubmitting={createServiceMutation.isPending || updateServiceMutation.isPending}
          onSubmit={async (values) => {
            if (editingService) {
              await updateServiceMutation.mutateAsync({ id: editingService.ID, values });
              return;
            }
            await createServiceMutation.mutateAsync(values);
          }}
        />

        <SlotEditorForm
          slot={editingSlot}
          isSubmitting={createSlotMutation.isPending || updateSlotMutation.isPending}
          onSubmit={async (values) => {
            if (editingSlot) {
              await updateSlotMutation.mutateAsync({ id: editingSlot.ID, values });
              return;
            }
            await createSlotMutation.mutateAsync(values);
          }}
        />
      </div>

      <div className="admin-grid wider">
        <div className="card data-panel">
          <div className="panel-head">
            <h3>Services</h3>
            {editingService ? (
              <button className="btn btn-ghost" onClick={() => setEditingService(null)}>
                Clear edit
              </button>
            ) : null}
          </div>

          <div className="stack-list compact">
            {(servicesQuery.data?.data ?? []).map((service) => (
              <div key={service.ID} className="item-row">
                <div>
                  <strong>{service.name}</strong>
                  <p>
                    {formatCurrency(service.price)} • {service.durationMinutes} min
                  </p>
                </div>
                <div className="inline-actions">
                  <button className="btn btn-secondary" onClick={() => setEditingService(service)}>
                    Edit
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => deleteServiceMutation.mutate(service.ID)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {!servicesQuery.data?.data.length ? (
            <EmptyState
              title="No services available"
              description="Create the first service using the form above."
            />
          ) : null}
        </div>

        <div className="card data-panel">
          <div className="panel-head">
            <h3>Slots</h3>
            {editingSlot ? (
              <button className="btn btn-ghost" onClick={() => setEditingSlot(null)}>
                Clear edit
              </button>
            ) : null}
          </div>

          <div className="stack-list compact">
            {(slotsQuery.data?.data ?? []).map((slot) => (
              <div key={slot.ID} className="item-row">
                <div>
                  <strong>
                    {slot.date} • {slot.time}
                  </strong>
                  <p>
                    {slot.isBooked ? "Booked" : "Free"} • {slot.isLocked ? "Locked" : "Open"}
                  </p>
                </div>

                <div className="inline-actions">
                  <button className="btn btn-secondary" onClick={() => setEditingSlot(slot)}>
                    Edit
                  </button>
                  {slot.isLocked ? (
                    <button className="btn btn-ghost" onClick={() => unlockSlotMutation.mutate(slot.ID)}>
                      Unlock
                    </button>
                  ) : (
                    <button className="btn btn-ghost" onClick={() => lockSlotMutation.mutate(slot.ID)}>
                      Lock
                    </button>
                  )}
                  <button className="btn btn-danger" onClick={() => deleteSlotMutation.mutate(slot.ID)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {!slotsQuery.data?.data.length ? (
            <EmptyState
              title="No slots available"
              description="Create the first slot using the form above."
            />
          ) : null}
        </div>
      </div>

      <div className="section-header left">
        <span className="eyebrow">All appointments</span>
        <h2>System-wide appointments</h2>
        <p>Admin-only view of all customer bookings.</p>
      </div>

      {appointmentsQuery.data?.data.length ? (
        <div className="stack-list">
          {appointmentsQuery.data.data.map((appointment) => (
            <AppointmentCard key={appointment.ID} appointment={appointment} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No appointments yet"
          description="Appointments created by customers will appear here."
        />
      )}
    </section>
  );
}
