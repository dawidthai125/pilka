import { LoginForm } from "@/features/auth/components/login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <LoginForm
      notice={
        error === "no_membership"
          ? "To konto nie należy do żadnego klubu. Poproś klub o zaproszenie albo zaloguj się na inne konto."
          : undefined
      }
    />
  );
}
