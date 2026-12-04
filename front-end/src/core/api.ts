import { useSyncExternalStore } from 'react';
import { env } from './env';

let usingMock = env.useMock;
const subs = new Set<() => void>();
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

function markMock(): void {
  if (usingMock) return;
  usingMock = true;
  subs.forEach(f => f());
}

/** Which data source is active: drives the footer badge. */
export function useUsingMock(): boolean {
  return useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb); }; }, () => usingMock);
}

/**
 * Every call receives a mock fallback so the UI keeps working without a backend.
 * Extension point: retries, caching, auth headers, error reporting.
 */
async function request<T>(method: 'GET' | 'POST', path: string, body: unknown, fallback: () => T): Promise<T> {
  if (env.useMock) { await wait(method === 'GET' ? 120 : 350); return fallback(); }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), env.requestTimeoutMs);
  try {
    const res = await fetch(`${env.apiUrl.replace(/\/$/, '')}${path}`, {
      method,
      headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch (e) {
    if (!env.fallbackToMock) throw e;
    markMock();
    return fallback();
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  get: <T,>(path: string, fallback: () => T) => request<T>('GET', path, undefined, fallback),
  post: <T,>(path: string, body: unknown, fallback: () => T) => request<T>('POST', path, body, fallback)
};
