import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ContentService } from '@core/services/content.service';
import { PassportService } from '@core/services/passport.service';
import { Exhibition } from '@core/models';
import { PageHeaderComponent } from '@shared/components/page-header.component';
import { StatePanelComponent } from '@shared/components/state-panel.component';
import { StampEarnedComponent } from '@shared/components/stamp-earned.component';

@Component({
  selector: 'hm-exhibitions',
  standalone: true,
  imports: [PageHeaderComponent, StatePanelComponent, StampEarnedComponent],
  template: `
    <div class="container">
      <hm-page-header title="Exhibitions" lead="Five galleries across three levels." />
      <div class="chips" role="group" aria-label="Filter by level">
        @for (z of zones(); track z) {
          <button type="button" class="chip" [attr.aria-pressed]="zone() === z" (click)="zone.set(z)">{{ z }}</button>
        }
      </div>
      @if (loading()) { <hm-state-panel /> }
      @else {
        <div class="grid list">
          @for (e of visible(); track e.id) {
            <article class="card" [id]="e.id">
              <h2>{{ e.title }}</h2>
              <p>{{ e.summary }}</p>
              <div class="row">
                <span class="badge">{{ e.zone }}</span>
                <span class="badge">{{ e.durationMin }} min</span>
                <span class="badge" [class.ok]="e.accessible" [class.warn]="!e.accessible">{{ e.accessible ? 'Step-free' : 'Stairs only' }}</span>
              </div>
            </article>
          }
        </div>
      }
      <hm-stamp-earned stampId="exhibitions" />
    </div>`,
  styles: [`.list { margin-top: 1.5rem; } h2 { font-size: 1.3rem; }`]
})
export class ExhibitionsComponent implements OnInit {
  private readonly content = inject(ContentService);
  private readonly passport = inject(PassportService);
  readonly items = signal<Exhibition[]>([]);
  readonly loading = signal(true);
  readonly zone = signal('All levels');
  readonly zones = computed(() => ['All levels', ...new Set(this.items().map(i => i.zone))]);
  readonly visible = computed(() => this.items().filter(i => this.zone() === 'All levels' || i.zone === this.zone()));

  ngOnInit(): void {
    this.content.exhibitions().subscribe(list => { this.items.set(list); this.loading.set(false); });
    this.passport.stamp('exhibitions');
  }
}
