import { AuthLink } from "@/components/auth/auth-link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function InvalidLinkCard() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Link nie działa</CardTitle>
        <CardDescription>Link wygasł albo został już użyty.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p>
          <AuthLink href="/forgot-password">Wyślij nowy link do ustawienia hasła</AuthLink>
        </p>
        <p>
          <AuthLink href="/login">Wróć do logowania</AuthLink>
        </p>
      </CardContent>
    </Card>
  );
}
