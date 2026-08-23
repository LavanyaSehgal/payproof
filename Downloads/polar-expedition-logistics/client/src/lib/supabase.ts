import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export function requireSupabase() {
  if (!supabase) {
    const error = new Error("Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the environment.");
    console.error("[Supabase configuration error]", { message: error.message, code: "CONFIG_MISSING", details: "Required Vite environment variables are missing.", hint: "Add the variables to .env.local and restart Vite." });
    throw error;
  }
  return supabase;
}
