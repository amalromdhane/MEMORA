import { Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CopilotService } from '@core/services/copilot.service';
import { PassportService } from '@core/services/passport.service';
import { ChatMessage } from '@core/models';
import { PageHeaderComponent } from '@shared/components/page-header.component';
import { StampEarnedComponent } from '@shared/components/stamp-earned.component';

@Component({
  selector: 'hm-copilot',
  standalone: true,
  imports: [FormsModule, PageHeaderComponent, StampEarnedComponent],
  template: `
    <div class="container">
      <hm-page-header title="Museum copilot" lead="Ask about exhibitions, the timeline, products or your passport." />
      <div class="log card" role="log" aria-live="polite" aria-label="Conversation" #log tabindex="0">
        @if (messages().length === 0) { <p class="muted">Say hello to start the conversation.</p> }
        @for (m of messages(); track $index) {
          <div class="msg" [class.me]="m.role === 'user'">
            <span class="visually-hidden">{{ m.role === 'user' ? 'You' : 'Copilot' }}:</span>{{ m.text }}
          </div>
        }
        @if (busy()) { <div class="msg muted">Copilot is typing…</div> }
      </div>
      <div class="chips" aria-label="Suggested questions">
        @for (s of suggestions(); track s) { <button type="button" class="chip" (click)="send(s)">{{ s }}</button> }
      </div>
      <form class="row bar" (ngSubmit)="send(draft)">
        <label class="visually-hidden" for="msg">Your message</label>
        <input id="msg" name="msg" type="text" autocomplete="off" [(ngModel)]="draft" placeholder="Ask a question" />
        <button class="btn primary" type="submit" [disabled]="busy() || !draft.trim()">Send</button>
      </form>
      <hm-stamp-earned stampId="copilot" />
    </div>`,
  styles: [`
    .log { height: 340px; overflow-y: auto; display: flex; flex-direction: column; gap: .6rem; margin-block: 1rem; }
    .msg { background: var(--surface-2); padding: .6rem .9rem; border-radius: 14px 14px 14px 4px; max-width: 80%; &.me { align-self: flex-end; background: var(--accent); color: var(--accent-ink); border-radius: 14px 14px 4px 14px; } }
    .bar { margin-top: 1rem; flex-wrap: nowrap; }
  `]
})
export class CopilotComponent {
  private readonly copilot = inject(CopilotService);
  private readonly passport = inject(PassportService);
  @ViewChild('log') log?: ElementRef<HTMLElement>;
  readonly messages = signal<ChatMessage[]>([]);
  readonly suggestions = signal<string[]>(['What exhibitions are open?', 'Is it accessible?', 'How do I earn stamps?']);
  readonly busy = signal(false);
  draft = '';

  send(text: string): void {
    const message = text.trim();
    if (!message || this.busy()) return;
    const history = this.messages();
    this.messages.set([...history, { role: 'user', text: message }]);
    this.draft = '';
    this.busy.set(true);
    this.scroll();
    this.copilot.ask(message, history).subscribe({
      next: res => {
        this.messages.update(l => [...l, { role: 'copilot', text: res.reply }]);
        if (res.suggestions?.length) this.suggestions.set(res.suggestions);
        this.passport.stamp('copilot');
      },
      error: () => this.messages.update(l => [...l, { role: 'copilot', text: 'Sorry, I could not reach the guide. Please try again.' }]),
      complete: () => { this.busy.set(false); this.scroll(); }
    });
  }

  private scroll(): void {
    setTimeout(() => { const el = this.log?.nativeElement; if (el) el.scrollTop = el.scrollHeight; });
  }
}
