import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

let supabase: SupabaseClient<Database> | null = null;

function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function getSupabase(): SupabaseClient<Database> | null {
  if (supabase) return supabase;
  if (!isValidUrl(supabaseUrl) || !supabaseAnonKey) return null;
  supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
  return supabase;
}
