/**
 * AppointmentsPage
 * Displays a list of all user's appointments with their details and status.
 * Allows users to view upcoming and past appointments in one centralized location.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getMyAppointments,
  cancelAppointment,
  deleteAppointment,
} from "@/api/appointments";
import { SectionHeader } from "@/ui/SectionHeader";
import { AppointmentCard } from "@/ui/AppointmentCard";
import { EmptyState } from "@/ui/EmptyState";
import { getFriendlyError } from "@/lib/utils";

export function AppointmentsPage() {
  const queryClient = useQueryClient();

  const appointmentsQuery = useQuery({
    queryKey: ["appointments", "me"],
    queryFn: () => getMyAppointments(),
  });

  const cancelMutation = useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => {
      toast.success("Appointment cancelled");
      queryClient.invalidateQueries({ queryKey: ["appointments", "me"] });
      queryClient.invalidateQueries({ queryKey: ["slots"] });
    },
    onError: (error) => toast.error(getFriendlyError(error, "Could not cancel appointment")),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAppointment,
    onSuccess: () => {
      toast.success("Appointment deleted");
      queryClient.invalidateQueries({ queryKey: ["appointments", "me"] });
      queryClient.invalidateQueries({ queryKey: ["slots"] });
    },
    onError: (error) => toast.error(getFriendlyError(error, "Could not delete appointment")),
  });

  return (
    <section className="container section">
      <SectionHeader
        eyebrow="My appointments"
        title="Manage your bookings"
        subtitle="View, cancel, or delete your appointments from here."
      />

      {appointmentsQuery.isLoading ? <div className="center-card">Loading appointments...</div> : null}

      {appointmentsQuery.data?.data.length ? (
        <div className="stack-list">
          {appointmentsQuery.data.data.map((appointment) => (
            <AppointmentCard
              key={appointment.ID}
              appointment={appointment}
              onCancel={(id) => cancelMutation.mutate(id)}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
          ))}
        </div>
      ) : null}

      {!appointmentsQuery.isLoading && !appointmentsQuery.data?.data.length ? (
        <EmptyState
          title="No appointments yet"
          description="Once you create a booking, it will show up here."
        />
      ) : null}
    </section>
  );
}
