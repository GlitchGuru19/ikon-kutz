/**
 * Purpose: Rules for choosing a new admin password.
 * Why: One place decides what is acceptable, so the Account page and the reset page agree.
 * Output/Returns: A short problem message, or null when the password is fine.
 */

export const MIN_PASSWORD_LENGTH = 8;

export function validateNewPassword(next: string, confirm: string, current?: string): string | null {
  if (next.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (next.length > 72) return "Use 72 characters or fewer.";
  if (next !== confirm) return "The two new passwords do not match.";
  if (current !== undefined && next === current) return "Choose a password different from your current one.";
  return null;
}

/** True when the sign-in link Supabase sent has already expired or was used (it puts this in the address). */
export function recoveryLinkFailed(hashOrSearch: string): boolean {
  const text = hashOrSearch.replace(/^[#?]/, "");
  const params = new URLSearchParams(text);
  return params.has("error") || params.has("error_code") || params.has("error_description");
}
