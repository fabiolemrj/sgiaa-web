import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { TrocarSenhaDialogComponent } from '../trocar-senha-dialog/trocar-senha-dialog.component';
import { Usuario } from '../models/usuario.models';
import { UsuarioService } from '../services/usuario.service';
import { UsuarioFormComponent } from '../usuario-form/usuario-form.component';
import { UsuarioPerfisDialogComponent } from '../usuario-perfis-dialog/usuario-perfis-dialog.component';

@Component({
  selector: 'app-usuarios-list',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './usuarios-list.component.html',
  styleUrl: './usuarios-list.component.scss'
})
export class UsuariosListComponent implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<Usuario>([]);
  readonly displayedColumns = ['nome', 'email', 'situacao', 'acoes'];
  readonly loading = signal(true);

  ngOnInit(): void {
    this.dataSource.filterPredicate = (usuario, filtro) =>
      `${usuario.nome} ${usuario.email}`.toLowerCase().includes(filtro);
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.usuarioService.listar().subscribe({
      next: (usuarios) => {
        this.dataSource.data = usuarios;
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar os usuários.', err);
      }
    });
  }

  aplicarFiltro(valor: string): void {
    this.dataSource.filter = valor.trim().toLowerCase();
  }

  novo(): void {
    const ref = this.dialog.open(UsuarioFormComponent, {
      width: '480px',
      data: {}
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open('Usuário criado.', 'Fechar', { duration: 3000 });
        this.carregar();
      }
    });
  }

  editar(usuario: Usuario): void {
    const ref = this.dialog.open(UsuarioFormComponent, {
      width: '480px',
      data: { usuario }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open('Usuário atualizado.', 'Fechar', { duration: 3000 });
        this.carregar();
      }
    });
  }

  alterarSenha(usuario: Usuario): void {
    const ref = this.dialog.open(TrocarSenhaDialogComponent, {
      width: '420px',
      data: usuario
    });

    ref.afterClosed().subscribe((alterada) => {
      if (alterada) {
        this.snackBar.open('Senha alterada.', 'Fechar', { duration: 3000 });
      }
    });
  }

  perfis(usuario: Usuario): void {
    this.dialog.open(UsuarioPerfisDialogComponent, {
      width: '460px',
      data: { usuario }
    });
  }

  ativar(usuario: Usuario): void {
    this.usuarioService.ativar(usuario.id).subscribe({
      next: () => {
        this.snackBar.open('Usuário ativado.', 'Fechar', { duration: 3000 });
        this.carregar();
      },
      error: (err: unknown) => this.mostrarErro('Não foi possível ativar o usuário.', err)
    });
  }

  inativar(usuario: Usuario): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Inativar usuário',
        mensagem: `Deseja inativar o usuário "${usuario.nome}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.usuarioService.inativar(usuario.id).subscribe({
        next: () => {
          this.snackBar.open('Usuário inativado.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err: unknown) => this.mostrarErro('Não foi possível inativar o usuário.', err)
      });
    });
  }

  private mostrarErro(mensagem: string, err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.snackBar.open(detail ?? mensagem, 'Fechar', { duration: 6000 });
  }
}
