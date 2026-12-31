import { InvalidLinkCard } from "@/features/auth/components/invalid-link-card";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { getUser } from "@/lib/supabase/server";

export default async function ResetPasswordPage() {
  const user = await getUser();
  if (!user) return <InvalidLinkCard />;
  return <ResetPasswordForm email={user.email ?? ""} />;
}
