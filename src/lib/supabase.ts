
import { createClient } from "@supabase/supabase-js";

/**
 * Purpose: Read the Supabase project URL from the environment.
 * Why: Keeps project configuration outside the application source code.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

/**
 * Purpose: Read the Supabase publishable key.
 * Why: Allows the browser application to identify itself to Supabase.
 */
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

/**
 * Purpose: Validate the required configuration.
 * Why: Gives us a clear error instead of an unclear connection failure.
 */
if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    "Missing Supabase configuration. Check your .env.local file.",
  );
}

/**
 * Purpose: Create and export one Supabase client.
 * Why: Other files can import this shared client instead of creating
 * multiple connections throughout the application.
 */
export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey,
);
