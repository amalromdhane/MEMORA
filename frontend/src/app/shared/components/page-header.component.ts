import { Component, input } from '@angular/core';

@Component({
  selector: 'hm-page-header',
  standalone: true,
  template: `
    <header class="ph">
      <h1>{{ title() }}</h1>
      @if (lead()) { <p class="lead">{{ lead() }}</p> }
      <ng-content />
    </header>`,
  styles: [`.ph { padding-block: 2.5rem 1rem; h1 { font-size: clamp(2rem, 5vw, 3rem); } }`]
})
export class PageHeaderComponent {
  title = input.required<string>();
  lead = input<string>('');
}
