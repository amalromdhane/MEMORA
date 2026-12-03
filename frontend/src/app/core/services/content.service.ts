import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Exhibition, Product, TimelineEvent } from '../models';
import { EXHIBITIONS, PRODUCTS, TIMELINE } from '../mock/mock-data';

/** Read-only museum content. Endpoints: GET /timeline, /exhibitions, /products, /products/:id */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly api = inject(ApiService);
  timeline(): Observable<TimelineEvent[]> { return this.api.get('/timeline', () => TIMELINE); }
  exhibitions(): Observable<Exhibition[]> { return this.api.get('/exhibitions', () => EXHIBITIONS); }
  products(): Observable<Product[]> { return this.api.get('/products', () => PRODUCTS); }
  product(id: string): Observable<Product | null> {
    return this.api.get<Product | null>(`/products/${encodeURIComponent(id)}`, () => PRODUCTS.find(p => p.id === id) ?? null);
  }
}
