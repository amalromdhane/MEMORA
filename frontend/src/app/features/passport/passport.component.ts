import { Component, inject } from '@angular/core';
import { PassportService } from '@core/services/passport.service';
import { PageHeaderComponent } from '@shared/components/page-header.component';

@Component({
  selector: 'hm-passport',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <div class="container">
      <hm-page-header title="Visitor passport" lead="Stamps are saved in this browser. Connect an account later to keep them everywhere." />
      <div class="card stack">
        <div>
          <label for="name">Visitor name</label>
          <input id="name" type="text" [value]="p.name()" (change)="p.setName($any($event.target).value)" placeholder="Your name" />
        </div>
        <div>
          <p id="prog" style="margin:0 0 .4rem">{{ p.earned().length }} of {{ p.definitions.length }} stamps</p>
          <div class="progress" role="progressbar" aria-labelledby="prog" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="p.progress()"><span [style.width.%]="p.progress()"></span></div>
        </div>
      </div>
      <ul class="grid stamps">
        @for (s of p.definitions; track s.id) {
          <li class="card" [class.on]="p.has(s.id)">
            <h2>{{ s.label }}</h2>
            <p class="muted">{{ s.hint }}</p>
            <span class="badge" [class.ok]="p.has(s.id)">{{ p.has(s.id) ? 'Collected' : 'Not yet' }}</span>
          </li>
        }
      </ul>
      <button class="btn" type="button" (click)="p.reset()">Reset stamps</button>
    </div>`,
  styles: [`.stamps { list-style: none; padding: 0; margin: 1.5rem 0; } h2 { font-size: 1.15rem; } .on { border-color: var(--accent); }`]
})
export class PassportComponent {
  readonly p = inject(PassportService);
}
