import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

const placeholder = () =>
  import('./shared/components/feature-placeholder/feature-placeholder.component').then(
    (m) => m.FeaturePlaceholderComponent
  );

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./core/layout/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        data: { title: 'Início' }
      },
      { path: 'instrutores', loadComponent: placeholder, data: { title: 'Instrutores' } },
      {
        path: 'cursos',
        loadComponent: () =>
          import('./features/cursos/cursos-list/cursos-list.component').then(
            (m) => m.CursosListComponent
          ),
        data: { title: 'Cursos' }
      },
      { path: 'disciplinas', loadComponent: placeholder, data: { title: 'Disciplinas' } },
      { path: 'ambientes', loadComponent: placeholder, data: { title: 'Ambientes' } },
      { path: 'turmas', loadComponent: placeholder, data: { title: 'Turmas' } },
      { path: 'agenda', loadComponent: placeholder, data: { title: 'Agenda' } },
      { path: 'usuarios', loadComponent: placeholder, data: { title: 'Usuários' } },
      { path: 'auditoria', loadComponent: placeholder, data: { title: 'Auditoria' } },
      { path: 'comunicacao', loadComponent: placeholder, data: { title: 'Comunicação' } },
      { path: '**', redirectTo: 'inicio' }
    ]
  },
  { path: '**', redirectTo: '' }
];
