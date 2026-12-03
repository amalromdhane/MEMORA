import { Component, effect, inject, input, signal } from '@angular/core';
import { CurrencyPipe, KeyValuePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ContentService } from '@core/services/content.service';
import { PassportService } from '@core/services/passport.service';
import { Product } from '@core/models';
import { StatePanelComponent } from '@shared/components/state-panel.component';
import { StampEarnedComponent } from '@shared/components/stamp-earned.component';

/** Route param `:id` is bound to the `id` input (withComponentInputBinding). */
@Component({
  selector: 'hm-product-detail',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, KeyValuePipe, StatePanelComponent, StampEarnedComponent],
  template: `
    <div class="container section">
      <a routerLink="/products">‹ Back to catalogue</a>
      @if (loading()) { <hm-state-panel /> }
      @else if (product()) {
        <article class="card">
          <span class="badge">{{ product()!.category }}</span>
          <h1>{{ product()!.name }}</h1>
          <p class="lead">{{ product()!.description }}</p>
          <p><strong>{{ product()!.price | currency: 'USD' : 'symbol' : '1.0-0' }}</strong></p>
          <h2>Specifications</h2>
          <dl>
            @for (s of product()!.specs | keyvalue; track s.key) { <div><dt>{{ s.key }}</dt><dd>{{ s.value }}</dd></div> }
          </dl>
          <div class="chips">@for (t of product()!.tags; track t) { <span class="badge">{{ t }}</span> }</div>
        </article>
        <hm-stamp-earned stampId="products" />
      } @else { <hm-state-panel message="We could not find that product." /> }
    </div>`,
  styles: [`
    h1 { font-size: clamp(1.8rem, 4vw, 2.6rem); margin-top: .5rem; }
    dl { display: grid; gap: .5rem; margin: 0 0 1rem; }
    dl div { display: flex; justify-content: space-between; gap: 1rem; border-bottom: 1px solid var(--line); padding-bottom: .4rem; }
    dt { color: var(--muted); } dd { margin: 0; text-align: right; }
  `]
})
export class ProductDetailComponent {
  private readonly content = inject(ContentService);
  private readonly passport = inject(PassportService);
  readonly id = input<string>('');
  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);

  constructor() {
    effect(() => {
      const id = this.id();
      if (!id) return;
      this.loading.set(true);
      this.content.product(id).subscribe(p => {
        this.product.set(p); this.loading.set(false);
        if (p) this.passport.stamp('products');
      });
    }, { allowSignalWrites: true });
  }
}
