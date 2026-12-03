import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NAV_ITEMS } from '@core/config/nav';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'hm-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent {
  readonly items = NAV_ITEMS;
  readonly open = signal(false);
  readonly api = inject(ApiService);
}
