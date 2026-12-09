/** Server-only API base URL. The browser never calls the API directly (ADR-002, ADR-004). */
export const getApiBaseUrl = () => process.env.API_BASE_URL ?? "";

/**
 * Demo login hint under the sign-in form. Needs NEXT_PUBLIC_SHOW_DEMO_CREDS=true plus DEMO_EMAIL and DEMO_PASSWORD
 * (server-only; this is read in the login page, a Server Component).
 */
export const getDemoCredentials = (): { email: string; password: string } | null => {
  if (process.env.NEXT_PUBLIC_SHOW_DEMO_CREDS !== "true") return null;
  const email = process.env.DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD;
  return email && password ? { email, password } : null;
};
