const e = import.meta.env;

/** Configure through VITE_* variables (see .env.example). */
export const env = {
  apiUrl: (e.VITE_API_URL as string | undefined) ?? 'http://localhost:8080/api',
  /** true: never call the backend, always use mock data */
  useMock: e.VITE_USE_MOCK !== 'false',
  /** true: if a backend call fails, silently fall back to mock data */
  fallbackToMock: e.VITE_FALLBACK_TO_MOCK !== 'false',
  requestTimeoutMs: Number(e.VITE_TIMEOUT_MS ?? 5000)
};
