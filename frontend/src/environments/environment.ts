/** Development defaults. Set useMock=false to talk to the backend. */
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  /** true: never call the backend, always use mock data */
  useMock: true,
  /** true: if a backend call fails, silently fall back to mock data */
  fallbackToMock: true,
  requestTimeoutMs: 5000
};
