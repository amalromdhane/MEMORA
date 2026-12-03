import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '@shared/components/page-header.component';

@Component({
  selector: 'hm-not-found',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent],
  template: `<div class="container"><hm-page-header title="Page not found" lead="This corridor leads nowhere yet." /><a class="btn primary" routerLink="/">Back to the lobby</a></div>`
})
export class NotFoundComponent {}
