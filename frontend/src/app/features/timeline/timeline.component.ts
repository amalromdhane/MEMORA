import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ContentService } from '@core/services/content.service';
import { PassportService } from '@core/services/passport.service';
import { TimelineEvent } from '@core/models';
import { PageHeaderComponent } from '@shared/components/page-header.component';
import { StatePanelComponent } from '@shared/components/state-panel.component';
import { StampEarnedComponent } from '@shared/components/stamp-earned.component';

@Component({
  selector: 'hm-timeline',
  standalone: true,
  imports: [PageHeaderComponent, StatePanelComponent, StampEarnedComponent],
  template: `
    <div class="container">
      <hm-page-header title="Timeline" lead="Twenty years, eight turning points." />
      <div class="chips" role="group" aria-label="Filter by category">
        @for (c of categories; track c) {
          <button type="button" class="chip" [attr.aria-pressed]="filter() === c" (click)="filter.set(c)">{{ c }}</button>
        }
      </div>
      @if (loading()) { <hm-state-panel /> }
      @else if (visible().length === 0) { <hm-state-panel message="No events in this category yet." /> }
      @else {
        <ol class="tl">
          @for (e of visible(); track e.id) {
            <li><span class="year">{{ e.year }}</span>
              <div class="card"><h2>{{ e.title }}</h2><p>{{ e.summary }}</p><span class="badge">{{ e.category }}</span></div></li>
          }
        </ol>
      }
      <hm-stamp-earned stampId="timeline" />
    </div>`,
  styles: [`
    .tl { list-style: none; margin: 2rem 0 0; padding: 0 0 0 1rem; border-left: 2px solid var(--line); display: grid; gap: 1.25rem; }
    li { display: grid; grid-template-columns: 5rem 1fr; gap: 1rem; align-items: start; }
    .year { font-size: 1.5rem; color: var(--warm); font-weight: 300; }
    h2 { font-size: 1.25rem; }
    @media (max-width: 560px) { li { grid-template-columns: 1fr; gap: .25rem; } }
  `]
})
export class TimelineComponent implements OnInit {
  private readonly content = inject(ContentService);
  private readonly passport = inject(PassportService);
  readonly categories = ['all', 'science', 'society', 'planet', 'culture'];
  readonly events = signal<TimelineEvent[]>([]);
  readonly loading = signal(true);
  readonly filter = signal('all');
  readonly visible = computed(() => this.events().filter(e => this.filter() === 'all' || e.category === this.filter()));

  ngOnInit(): void {
    this.content.timeline().subscribe(list => { this.events.set([...list].sort((a, b) => a.year - b.year)); this.loading.set(false); });
    this.passport.stamp('timeline');
  }
}
