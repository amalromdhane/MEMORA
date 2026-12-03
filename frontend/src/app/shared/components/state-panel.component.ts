import { Component, input } from '@angular/core';

/** Loading / empty / error message. Announced politely to assistive tech. */
@Component({
  selector: 'hm-state-panel',
  standalone: true,
  template: `<div class="card" role="status" aria-live="polite"><p class="muted" style="margin:0">{{ message() }}</p></div>`
})
export class StatePanelComponent {
  message = input('Loading…');
}
