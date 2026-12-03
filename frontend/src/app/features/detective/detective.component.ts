import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DetectiveService } from '@core/services/detective.service';
import { PassportService } from '@core/services/passport.service';
import { DetectiveAnswer, DetectiveQuestion, DetectiveResult } from '@core/models';
import { PageHeaderComponent } from '@shared/components/page-header.component';
import { StatePanelComponent } from '@shared/components/state-panel.component';
import { StampEarnedComponent } from '@shared/components/stamp-earned.component';

@Component({
  selector: 'hm-detective',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, StatePanelComponent, StampEarnedComponent],
  template: `
    <div class="container">
      <hm-page-header title="Detective" lead="Five questions reveal how you investigate." />
      @if (loading()) { <hm-state-panel /> }
      @else if (result()) {
        <section class="card" aria-live="polite">
          <h2>{{ result()!.title }}</h2>
          <p>{{ result()!.description }}</p>
          <div class="row">
            <a class="btn primary" routerLink="/exhibitions" [fragment]="result()!.suggestedExhibitionId">See your gallery</a>
            <button class="btn" type="button" (click)="restart()">Start again</button>
          </div>
        </section>
        <hm-stamp-earned stampId="detective" />
      } @else if (current()) {
        <section class="card" aria-labelledby="q">
          <div class="progress" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="percent()"><span [style.width.%]="percent()"></span></div>
          <p class="muted">Question {{ index() + 1 }} of {{ questions().length }}</p>
          <h2 id="q">{{ current()!.text }}</h2>
          <div class="options" role="group" aria-labelledby="q">
            @for (o of current()!.options; track o.id) {
              <button type="button" class="btn opt" (click)="answer(current()!, o.id)">{{ o.label }}</button>
            }
          </div>
          @if (index() > 0) { <button class="btn back" type="button" (click)="back()">Previous question</button> }
        </section>
      }
    </div>`,
  styles: [`.options { display: grid; gap: .6rem; margin-block: 1rem; } .opt { justify-content: flex-start; text-align: left; } .back { margin-top: .5rem; }`]
})
export class DetectiveComponent implements OnInit {
  private readonly service = inject(DetectiveService);
  private readonly passport = inject(PassportService);
  readonly questions = signal<DetectiveQuestion[]>([]);
  readonly answers = signal<DetectiveAnswer[]>([]);
  readonly index = signal(0);
  readonly loading = signal(true);
  readonly result = signal<DetectiveResult | null>(null);
  readonly current = computed(() => this.questions()[this.index()] ?? null);
  readonly percent = computed(() => Math.round((this.index() / Math.max(this.questions().length, 1)) * 100));

  ngOnInit(): void {
    this.service.questions().subscribe(q => { this.questions.set(q); this.loading.set(false); });
  }

  answer(q: DetectiveQuestion, optionId: string): void {
    this.answers.update(a => [...a.filter(x => x.questionId !== q.id), { questionId: q.id, optionId }]);
    if (this.index() < this.questions().length - 1) { this.index.update(i => i + 1); return; }
    this.loading.set(true);
    this.service.submit(this.answers()).subscribe(r => { this.result.set(r); this.loading.set(false); this.passport.stamp('detective'); });
  }

  back(): void { this.index.update(i => Math.max(0, i - 1)); }
  restart(): void { this.answers.set([]); this.index.set(0); this.result.set(null); }
}
