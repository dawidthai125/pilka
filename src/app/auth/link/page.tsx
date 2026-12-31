import type { Metadata } from "next";

import { EmailLinkHandler } from "@/features/auth/components/email-link-handler";

export const metadata: Metadata = { title: "Logowanie z e-maila", robots: { index: false } };

export default function EmailLinkPage() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md items-center p-4">
      <EmailLinkHandler />
    </main>
  );
}
