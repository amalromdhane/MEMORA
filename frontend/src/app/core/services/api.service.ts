import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, delay, timeout } from 'rxjs/operators';
import { environment } from '@env/environment';

/**
 * Thin wrapper over HttpClient. Every call receives a mock fallback so the UI
 * keeps working without a backend. `usingMock` tells the UI which source is active.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly _usingMock = signal(environment.useMock);
  readonly usingMock = this._usingMock.asReadonly();

  get<T>(path: string, fallback: () => T): Observable<T> {
    if (environment.useMock) return of(fallback()).pipe(delay(120));
    return this.http.get<T>(this.url(path)).pipe(timeout(environment.requestTimeoutMs), catchError(e => this.recover(e, fallback)));
  }

  post<TBody, T>(path: string, body: TBody, fallback: () => T): Observable<T> {
    if (environment.useMock) return of(fallback()).pipe(delay(350));
    return this.http.post<T>(this.url(path), body).pipe(timeout(environment.requestTimeoutMs), catchError(e => this.recover(e, fallback)));
  }

  private url(path: string): string {
    return `${environment.apiUrl.replace(/\/$/, '')}${path}`;
  }

  private recover<T>(error: unknown, fallback: () => T): Observable<T> {
    if (!environment.fallbackToMock) return throwError(() => error);
    this._usingMock.set(true);
    return of(fallback());
  }
}
