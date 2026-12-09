import type { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guards';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage),
  },
  {
    path: 'cadastro',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/cadastro/cadastro.page').then(m => m.CadastroPage),
  },
  {
    // Área logada com abas: Painel, Pedidos e Perfil.
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/tabs/tabs.page').then(m => m.TabsPage),
    children: [
      { path: '', redirectTo: 'painel', pathMatch: 'full' },
      {
        path: 'painel',
        loadComponent: () => import('./pages/painel/painel.page').then(m => m.PainelPage),
      },
      {
        path: 'pedidos',
        loadComponent: () => import('./pages/pedidos/pedidos.page').then(m => m.PedidosPage),
      },
      {
        path: 'pedidos/novo',
        loadComponent: () => import('./pages/pedido-form/pedido-form.page').then(m => m.PedidoFormPage),
      },
      {
        path: 'pedidos/:id',
        loadComponent: () => import('./pages/pedido-form/pedido-form.page').then(m => m.PedidoFormPage),
      },
      {
        path: 'perfil',
        loadComponent: () => import('./pages/perfil/perfil.page').then(m => m.PerfilPage),
      },
    ],
  },
  { path: 'painel', redirectTo: 'app/painel' },
  { path: '**', redirectTo: 'login' },
];
