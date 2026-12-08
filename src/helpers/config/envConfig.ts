/** Server-only API base URL. The browser never calls the API directly (ADR-002, ADR-004). */
export const getApiBaseUrl = () => process.env.API_BASE_URL ?? "";

/** True while the backend is not built yet: fetchWithAuth answers from the in-memory mock API (src/lib/mock-api). */
export const isMockApi = () => process.env.MOCK_API === "true" || !process.env.API_BASE_URL;

export const showDemoCredentials = () => process.env.NEXT_PUBLIC_SHOW_DEMO_CREDS === "true";
