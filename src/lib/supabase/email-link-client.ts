import { createClient } from "@supabase/supabase-js";

import { getClientEnv } from "@/config/env";

/**
 * Client for requesting auth e-mails. The default PKCE flow ties the link to the browser that asked for it,
 * so a link opened on a phone would fail; the implicit flow works on any device.
 */
export function createEmailLinkClient() {
  const env = getClientEnv();
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
