import { Injectable, computed, signal } from '@angular/core';
import { STAMPS } from '../mock/mock-data';

const KEY = 'humanity2046.passport';

/** Visitor passport kept in localStorage. Extension point: sync with a backend account. */
@Injectable({ providedIn: 'root' })
export class PassportService {
  readonly definitions = STAMPS;
  readonly name = signal('');
  readonly earned = signal<string[]>([]);
  readonly progress = computed(() => Math.round((this.earned().length / this.definitions.length) * 100));

  constructor() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const data = JSON.parse(raw) as { name?: string; earned?: string[] };
        this.name.set(data.name ?? '');
        this.earned.set(Array.isArray(data.earned) ? data.earned : []);
      }
    } catch { /* storage unavailable: keep in memory */ }
  }

  has(id: string): boolean { return this.earned().includes(id); }

  stamp(id: string): void {
    if (this.has(id) || !this.definitions.some(d => d.id === id)) return;
    this.earned.update(list => [...list, id]);
    this.save();
  }

  setName(name: string): void { this.name.set(name.trim().slice(0, 40)); this.save(); }
  reset(): void { this.earned.set([]); this.save(); }

  private save(): void {
    try { localStorage.setItem(KEY, JSON.stringify({ name: this.name(), earned: this.earned() })); } catch { /* ignore */ }
  }
}
