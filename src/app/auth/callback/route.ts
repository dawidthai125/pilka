import { NextResponse } from "next/server";

import { getSiteUrl } from "@/config/env";
import { safeRedirectPath } from "@/lib/validators";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  // Behind the reverse proxy request.url holds the internal address (localhost).
  const origin = getSiteUrl();
  const code = searchParams.get("code");
  const next = safeRedirectPath(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      if (data.user) {
        const { activateInvitedMemberships } = await import("@/lib/members/activate-invited-memberships");
        await activateInvitedMemberships(data.user.id);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/error`);
}
