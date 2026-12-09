/** Server-only API base URL. The browser never calls the API directly (ADR-002, ADR-004). */
export const getApiBaseUrl = () => process.env.API_BASE_URL ?? "";

/** True while the backend is not built yet: fetchWithAuth answers from the in-memory mock API (src/lib/mock-api). */
export const isMockApi = () => process.env.MOCK_API === "true" || !process.env.API_BASE_URL;

/**
 * Demo login hint under the sign-in form. Needs NEXT_PUBLIC_SHOW_DEMO_CREDS=true plus DEMO_EMAIL and DEMO_PASSWORD
 * (server-only; this is read in the login page, a Server Component). The mock API has its own fixed demo admin.
 */
export const getDemoCredentials = (): { email: string; password: string } | null => {
  if (process.env.NEXT_PUBLIC_SHOW_DEMO_CREDS !== "true") return null;
  if (isMockApi()) return { email: "admin@doctortracker.dev", password: "Admin@12345" };
  const email = process.env.DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD;
  return email && password ? { email, password } : null;
};
