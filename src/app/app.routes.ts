import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadComponent: () => import('./core/layout/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        data: { title: 'Início' }
      },
      {
        path: 'instrutores',
        loadComponent: () =>
          import('./features/instrutores/instrutores-list/instrutores-list.component').then(
            (m) => m.InstrutoresListComponent
          ),
        data: { title: 'Instrutores' }
      },
      {
        path: 'instrutores/:id',
        loadComponent: () =>
          import('./features/instrutores/instrutor-detalhes/instrutor-detalhes.component').then(
            (m) => m.InstrutorDetalhesComponent
          ),
        data: { title: 'Detalhes do instrutor' }
      },
      {
        path: 'cursos',
        loadComponent: () =>
          import('./features/cursos/cursos-list/cursos-list.component').then(
            (m) => m.CursosListComponent
          ),
        data: { title: 'Cursos' }
      },
      {
        path: 'modulos',
        loadComponent: () =>
          import('./features/modulos/modulos-list/modulos-list.component').then(
            (m) => m.ModulosListComponent
          ),
        data: { title: 'Módulos' }
      },
      {
        path: 'disciplinas',
        loadComponent: () =>
          import('./features/disciplinas/disciplinas-list/disciplinas-list.component').then(
            (m) => m.DisciplinasListComponent
          ),
        data: { title: 'Disciplinas' }
      },
      {
        path: 'ambientes',
        loadComponent: () =>
          import('./features/ambientes/ambientes-list/ambientes-list.component').then(
            (m) => m.AmbientesListComponent
          ),
        data: { title: 'Ambientes' }
      },
      {
        path: 'turmas',
        loadComponent: () =>
          import('./features/turmas/turmas-list/turmas-list.component').then(
            (m) => m.TurmasListComponent
          ),
        data: { title: 'Turmas' }
      },
      {
        path: 'turmas/:id',
        loadComponent: () =>
          import('./features/turmas/turma-detalhes/turma-detalhes.component').then(
            (m) => m.TurmaDetalhesComponent
          ),
        data: { title: 'Detalhes da turma' }
      },
      {
        path: 'periodos-letivos',
        loadComponent: () =>
          import(
            './features/periodos-letivos/periodos-letivos-list/periodos-letivos-list.component'
          ).then((m) => m.PeriodosLetivosListComponent),
        data: { title: 'Períodos Letivos' }
      },
      {
        path: 'feriados-recessos',
        loadComponent: () =>
          import(
            './features/feriados-recessos/feriados-recessos-list/feriados-recessos-list.component'
          ).then((m) => m.FeriadosRecessosListComponent),
        data: { title: 'Feriados/Recessos' }
      },
      {
        path: 'agenda',
        loadComponent: () =>
          import('./features/agenda/agenda-list/agenda-list.component').then(
            (m) => m.AgendaListComponent
          ),
        data: { title: 'Agenda' }
      },
      {
        path: 'programacoes',
        loadComponent: () =>
          import('./features/agenda/programacoes/programacoes-list.component').then(
            (m) => m.ProgramacoesListComponent
          ),
        data: { title: 'Programações' }
      },
      {
        path: 'programacoes/:id',
        loadComponent: () =>
          import('./features/agenda/programacao-detalhes/programacao-detalhes.component').then(
            (m) => m.ProgramacaoDetalhesComponent
          ),
        data: { title: 'Detalhes da programação' }
      },
      {
        path: 'usuarios',
        loadComponent: () =>
          import('./features/usuarios/usuarios-page/usuarios-page.component').then(
            (m) => m.UsuariosPageComponent
          ),
        data: { title: 'Usuários' }
      },
      {
        path: 'auditoria',
        loadComponent: () =>
          import('./features/auditoria/auditoria-list/auditoria-list.component').then(
            (m) => m.AuditoriaListComponent
          ),
        data: { title: 'Auditoria' }
      },
      {
        path: 'comunicacao',
        loadComponent: () =>
          import('./features/comunicacao/comunicacao.component').then((m) => m.ComunicacaoComponent),
        data: { title: 'Comunicação' }
      },
      {
        path: 'sobre',
        loadComponent: () => import('./features/sobre/sobre.component').then((m) => m.SobreComponent),
        data: { title: 'Sobre o SGIAA' }
      },
      { path: '**', redirectTo: 'inicio' }
    ]
  },
  { path: '**', redirectTo: '' }
];
