import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { Perfil } from '../models/usuario.models';
import { UsuarioService } from '../services/usuario.service';
import { PerfilFormComponent } from '../perfil-form/perfil-form.component';
import { PerfilPermissoesDialogComponent } from '../perfil-permissoes-dialog/perfil-permissoes-dialog.component';

@Component({
  selector: 'app-perfis-list',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './perfis-list.component.html',
  styleUrl: './perfis-list.component.scss'
})
export class PerfisListComponent implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<Perfil>([]);
  readonly displayedColumns = ['nome', 'descricao', 'acoes'];
  readonly loading = signal(true);

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.usuarioService.listarPerfis().subscribe({
      next: (perfis) => {
        this.dataSource.data = perfis;
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar os perfis.', err);
      }
    });
  }

  novo(): void {
    const ref = this.dialog.open(PerfilFormComponent, {
      width: '480px',
      data: {}
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open('Perfil criado.', 'Fechar', { duration: 3000 });
        this.carregar();
      }
    });
  }

  editar(perfil: Perfil): void {
    const ref = this.dialog.open(PerfilFormComponent, {
      width: '480px',
      data: { perfil }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open('Perfil atualizado.', 'Fechar', { duration: 3000 });
        this.carregar();
      }
    });
  }

  permissoes(perfil: Perfil): void {
    this.dialog.open(PerfilPermissoesDialogComponent, {
      width: '500px',
      data: { perfil }
    });
  }

  remover(perfil: Perfil): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Remover perfil',
        mensagem: `Deseja remover o perfil "${perfil.nome}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.usuarioService.removerPerfil(perfil.id).subscribe({
        next: () => {
          this.snackBar.open('Perfil removido.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err: unknown) => this.mostrarErro('Não foi possível remover o perfil.', err)
      });
    });
  }

  private mostrarErro(mensagem: string, err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.snackBar.open(detail ?? mensagem, 'Fechar', { duration: 6000 });
  }
}
