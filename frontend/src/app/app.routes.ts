import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layouts/main-layout.component';

/** Add new features here: one lazy route per feature folder. */
export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: '', title: 'HUMANITY 2046', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },
      { path: 'timeline', title: 'Timeline · HUMANITY 2046', loadComponent: () => import('./features/timeline/timeline.component').then(m => m.TimelineComponent) },
      { path: 'exhibitions', title: 'Exhibitions · HUMANITY 2046', loadComponent: () => import('./features/exhibitions/exhibitions.component').then(m => m.ExhibitionsComponent) },
      { path: 'copilot', title: 'Copilot · HUMANITY 2046', loadComponent: () => import('./features/copilot/copilot.component').then(m => m.CopilotComponent) },
      { path: 'detective', title: 'Detective · HUMANITY 2046', loadComponent: () => import('./features/detective/detective.component').then(m => m.DetectiveComponent) },
      { path: 'game', title: 'Brick breaker · HUMANITY 2046', loadComponent: () => import('./features/game/game.component').then(m => m.GameComponent) },
      { path: 'products', title: 'Catalogue · HUMANITY 2046', loadComponent: () => import('./features/products/product-list.component').then(m => m.ProductListComponent) },
      { path: 'products/:id', title: 'Product · HUMANITY 2046', loadComponent: () => import('./features/products/product-detail.component').then(m => m.ProductDetailComponent) },
      { path: 'passport', title: 'Passport · HUMANITY 2046', loadComponent: () => import('./features/passport/passport.component').then(m => m.PassportComponent) },
      { path: '**', title: 'Not found · HUMANITY 2046', loadComponent: () => import('./features/home/not-found.component').then(m => m.NotFoundComponent) }
    ]
  }
];
