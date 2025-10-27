import { createClient } from "@supabase/supabase-js";
import { createServerClient as createSupabaseServerClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// Client-side Supabase client (for browser)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side Supabase client (for server components and actions)
export async function createServerClient() {
  const { cookies } = await import("next/headers");

  return createSupabaseServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      async getAll() {
        return (await cookies()).getAll().map((cookie) => ({
          name: cookie.name,
          value: cookie.value,
        }));
      },
      async setAll() {
        // Setting cookies in server components/actions requires headers()
        // This is handled by middleware
      },
    },
  });
}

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
