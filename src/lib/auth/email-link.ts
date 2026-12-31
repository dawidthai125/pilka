/** Page that every link from an auth e-mail (password reset, invitation) comes back to. */
export const EMAIL_LINK_PATH = "/auth/link";

export type EmailLinkTokens = { accessToken: string; refreshToken: string };

/**
 * Supabase Auth returns the session of an e-mail link in the URL fragment, which only the browser can see.
 * Returns null when the link expired, was already used or carries no session.
 */
export function parseEmailLinkFragment(hash: string): EmailLinkTokens | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (params.get("error") || !accessToken || !refreshToken) return null;
  return { accessToken, refreshToken };
}
