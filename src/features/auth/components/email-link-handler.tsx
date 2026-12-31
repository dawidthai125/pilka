"use client";

import { useEffect, useRef, useState } from "react";

import { completeEmailLink } from "@/features/auth/actions";
import { InvalidLinkCard } from "@/features/auth/components/invalid-link-card";
import { parseEmailLinkFragment } from "@/lib/auth/email-link";

export function EmailLinkHandler() {
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // The tokens work once, so the effect must not run twice.
    if (started.current) return;
    started.current = true;

    const tokens = parseEmailLinkFragment(window.location.hash);
    // Keep the tokens out of the browser history.
    window.history.replaceState(null, "", window.location.pathname);

    void (async () => {
      const ok = tokens ? await completeEmailLink(tokens).catch(() => false) : false;
      if (ok) window.location.replace("/reset-password");
      else setFailed(true);
    })();
  }, []);

  if (failed) return <InvalidLinkCard />;
  return (
    <p role="status" className="w-full text-center text-sm text-muted-foreground">
      Sprawdzamy link…
    </p>
  );
}
