import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error("Missing Supabase environment variables");
}

// Refuse to start if not local - only check at runtime
if (typeof window !== "undefined") {
  if (!SUPABASE_URL.includes("127.0.0.1") && !SUPABASE_URL.includes("localhost")) {
    throw new Error(
      `[ZOLU Dev Hub] Supabase URL must be local (127.0.0.1 or localhost). Got: ${SUPABASE_URL}`
    );
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("[ZOLU Dev Hub] Dev Hub refuses to run in NODE_ENV=production");
  }
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: {
      getItem: (key) => {
        if (typeof window === "undefined") return null;
        const value = localStorage.getItem(`zolu-dev-hub-${key}`);
        return value;
      },
      setItem: (key, value) => {
        if (typeof window === "undefined") return;
        localStorage.setItem(`zolu-dev-hub-${key}`, value);
      },
      removeItem: (key) => {
        if (typeof window === "undefined") return;
        localStorage.removeItem(`zolu-dev-hub-${key}`);
      },
    },
  },
});
