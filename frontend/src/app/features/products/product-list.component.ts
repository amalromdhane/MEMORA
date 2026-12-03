import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContentService } from '@core/services/content.service';
import { Product } from '@core/models';
import { PageHeaderComponent } from '@shared/components/page-header.component';
import { StatePanelComponent } from '@shared/components/state-panel.component';

@Component({
  selector: 'hm-product-list',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, FormsModule, PageHeaderComponent, StatePanelComponent],
  template: `
    <div class="container">
      <hm-page-header title="Catalogue" lead="Smart products from the museum shop." />
      <div class="row">
        <div><label for="q">Search</label><input id="q" type="search" [ngModel]="query()" (ngModelChange)="query.set($event)" placeholder="Name or tag" /></div>
        <div class="chips" role="group" aria-label="Filter by category">
          @for (c of categories(); track c) { <button type="button" class="chip" [attr.aria-pressed]="category() === c" (click)="category.set(c)">{{ c }}</button> }
        </div>
      </div>
      @if (loading()) { <hm-state-panel /> }
      @else if (visible().length === 0) { <hm-state-panel message="No products match. Try another search." /> }
      @else {
        <div class="grid list">
          @for (p of visible(); track p.id) {
            <a class="card link" [routerLink]="['/products', p.id]">
              <span class="badge">{{ p.category }}</span>
              <h2>{{ p.name }}</h2><p class="muted">{{ p.summary }}</p>
              <strong>{{ p.price | currency: 'USD' : 'symbol' : '1.0-0' }}</strong>
            </a>
          }
        </div>
      }
    </div>`,
  styles: [`.list { margin-top: 1.5rem; } h2 { font-size: 1.25rem; margin-top: .5rem; } .row { align-items: flex-end; }`]
})
export class ProductListComponent implements OnInit {
  private readonly content = inject(ContentService);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly query = signal('');
  readonly category = signal('All');
  readonly categories = computed(() => ['All', ...new Set(this.products().map(p => p.category))]);
  readonly visible = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.products().filter(p => (this.category() === 'All' || p.category === this.category())
      && (!q || p.name.toLowerCase().includes(q) || p.tags.some(t => t.includes(q))));
  });

  ngOnInit(): void { this.content.products().subscribe(p => { this.products.set(p); this.loading.set(false); }); }
}
