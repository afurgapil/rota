import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Lead {
  id?: string;
  email: string;
  name: string;
  company?: string;
  role?: string;
  industry?: string;
  country?: string;
  message?: string;
  locale?: string;
  created_at?: string;
}

export interface DemoRequest extends Lead {
  timezone?: string;
  use_case?: string;
  notes?: string;
}
