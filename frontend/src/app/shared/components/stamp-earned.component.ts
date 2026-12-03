import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PassportService } from '@core/services/passport.service';

/** Shows a small notice once a stamp is earned. */
@Component({
  selector: 'hm-stamp-earned',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div role="status" aria-live="polite">
      @if (earned()) { <p class="badge ok">Stamp earned: {{ label() }}. <a routerLink="/passport">View passport</a></p> }
    </div>`
})
export class StampEarnedComponent {
  private readonly passport = inject(PassportService);
  stampId = input.required<string>();
  earned = computed(() => this.passport.earned().includes(this.stampId()));
  label = computed(() => this.passport.definitions.find(d => d.id === this.stampId())?.label ?? '');
}
