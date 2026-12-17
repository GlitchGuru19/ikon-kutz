/**
 * Utility Functions
 * Helper functions for formatting currency, dates, and handling API errors.
 * Used throughout the application for consistent data presentation and error messaging.
 */

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-ZM", {
    style: "currency",
    currency: "ZMW",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPrettyDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function getFriendlyError(error: unknown, fallback = "Something went wrong"): string {
  if (typeof error === "string") return error;

  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: unknown }).response === "object"
  ) {
    const response = (error as {
      response?: {
        data?: { error?: string; message?: string };
      };
    }).response;

    return response?.data?.error || response?.data?.message || fallback;
  }

  if (error instanceof Error && error.message) return error.message;

  return fallback;
}

export function combineDateAndTime(date: string, time: string): string {
  return `${date} ${time}`;
}
