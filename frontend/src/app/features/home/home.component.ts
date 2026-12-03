import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NAV_ITEMS } from '@core/config/nav';

@Component({
  selector: 'hm-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero container">
      <div class="copy">
        <h1>Step twenty years into the future.</h1>
        <p class="lead">HUMANITY 2046 is a museum about the decades between now and then: what changed, who changed it, and what you would keep.</p>
        <div class="row">
          <a class="btn primary" routerLink="/exhibitions">Plan your visit</a>
          <a class="btn" routerLink="/detective">Find your path</a>
        </div>
      </div>
      <svg class="rings" viewBox="0 0 200 200" role="img" aria-label="Concentric rings around a glowing point">
        <circle cx="100" cy="100" r="92" fill="none" stroke="#2b3a63" stroke-width="1.5"/>
        <circle cx="100" cy="100" r="66" fill="none" stroke="#7ee8d0" stroke-width="1.5" stroke-dasharray="3 7"/>
        <circle cx="100" cy="100" r="40" fill="none" stroke="#2b3a63" stroke-width="1.5"/>
        <circle cx="100" cy="100" r="12" fill="#ffb454"/>
      </svg>
    </section>
    <section class="container section" aria-labelledby="explore">
      <h2 id="explore">Explore the museum</h2>
      <div class="grid">
        @for (item of items; track item.path) {
          <a class="card link" [routerLink]="item.path"><h3>{{ item.label }}</h3><p class="muted" style="margin:0">{{ item.blurb }}</p></a>
        }
      </div>
    </section>`,
  styles: [`
    .hero { display: grid; gap: 2rem; padding-block: 3rem 1rem; align-items: center; grid-template-columns: 1.3fr 1fr; }
    .rings { width: min(100%, 360px); justify-self: center; }
    @media (max-width: 760px) { .hero { grid-template-columns: 1fr; } .rings { max-width: 220px; } }
  `]
})
export class HomeComponent {
  readonly items = NAV_ITEMS;
}
