import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-shell',
  imports: [
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss'
})
export class ShellComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly isHandset = toSignal(
    inject(BreakpointObserver)
      .observe([Breakpoints.Handset])
      .pipe(map((result) => result.matches)),
    { initialValue: false }
  );

  readonly navItems: NavItem[] = [
    { path: '/inicio', label: 'Início', icon: 'home' },
    { path: '/instrutores', label: 'Instrutores', icon: 'people' },
    { path: '/cursos', label: 'Cursos', icon: 'school' },
    { path: '/modulos', label: 'Módulos', icon: 'view_module' },
    { path: '/disciplinas', label: 'Disciplinas', icon: 'menu_book' },
    { path: '/ambientes', label: 'Ambientes', icon: 'meeting_room' },
    { path: '/turmas', label: 'Turmas', icon: 'groups' },
    { path: '/periodos-letivos', label: 'Períodos Letivos', icon: 'date_range' },
    { path: '/feriados-recessos', label: 'Feriados/Recessos', icon: 'event_busy' },
    { path: '/programacoes', label: 'Programações', icon: 'event_note' },
    { path: '/agenda', label: 'Agenda', icon: 'calendar_month' },
    { path: '/usuarios', label: 'Usuários', icon: 'admin_panel_settings' },
    { path: '/auditoria', label: 'Auditoria', icon: 'receipt_long' },
    { path: '/comunicacao', label: 'Comunicação', icon: 'email' },
    { path: '/sobre', label: 'Sobre', icon: 'info' }
  ];

  constructor() {
    effect((onCleanup) => {
      const expiraEm = this.authService.tokenExpiraEm();
      if (expiraEm == null) {
        return;
      }

      const restante = expiraEm - Date.now();
      const timer = setTimeout(() => this.renovarOuSair(), Math.max(restante, 0));
      onCleanup(() => clearTimeout(timer));
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  private renovarOuSair(): void {
    const expiraEm = this.authService.tokenExpiraEm();
    if (expiraEm != null && expiraEm > Date.now()) {
      return;
    }

    if (!this.authService.getRefreshToken()) {
      this.logout();
      return;
    }

    this.authService.renovarToken().subscribe({
      error: () => this.logout()
    });
  }
}
