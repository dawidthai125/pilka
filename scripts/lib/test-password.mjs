/** Hasło kont testowych tylko ze środowiska (.env.local). Bez wartości domyślnej w repozytorium. */
export function requireTestPassword() {
  const value = process.env.SETUP_TEST_PASSWORD?.trim();
  if (!value) {
    throw new Error("Brak SETUP_TEST_PASSWORD w .env.local");
  }
  return value;
}
