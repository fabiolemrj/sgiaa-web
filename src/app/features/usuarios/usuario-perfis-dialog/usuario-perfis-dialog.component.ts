import { Component, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Perfil, Usuario } from '../models/usuario.models';
import { UsuarioService } from '../services/usuario.service';

export interface UsuarioPerfisDialogData {
  usuario: Usuario;
}

@Component({
  selector: 'app-usuario-perfis-dialog',
  imports: [
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>Perfis de {{ usuario.nome }}</h2>

    <mat-dialog-content>
      @if (loading()) {
        <div class="loading"><mat-spinner diameter="32" /></div>
      } @else if (perfis().length === 0) {
        <p>Nenhum perfil cadastrado.</p>
      } @else {
        <div class="lista">
          @for (perfil of perfis(); track perfil.id) {
            <mat-checkbox
              [checked]="estaVinculado(perfil.id)"
              [disabled]="salvando().has(perfil.id)"
              (change)="alternar(perfil, $event)">
              {{ perfil.nome }}
            </mat-checkbox>
          }
        </div>
      }
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Fechar</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .loading {
        display: flex;
        justify-content: center;
        padding: 1.5rem;
      }

      .lista {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        min-width: 320px;
      }
    `
  ]
})
export class UsuarioPerfisDialogComponent {
  readonly usuario = inject<UsuarioPerfisDialogData>(MAT_DIALOG_DATA).usuario;
  private readonly usuarioService = inject(UsuarioService);
  private readonly snackBar = inject(MatSnackBar);

  readonly perfis = signal<Perfil[]>([]);
  readonly loading = signal(true);
  readonly vinculados = signal<Set<number>>(new Set());
  readonly salvando = signal<Set<number>>(new Set());

  constructor() {
    forkJoin({
      perfis: this.usuarioService.listarPerfis(),
      vinculados: this.usuarioService.listarPerfisDoUsuario(this.usuario.id)
    }).subscribe({
      next: ({ perfis, vinculados }) => {
        this.perfis.set(perfis);
        this.vinculados.set(new Set(vinculados.map((p) => p.id)));
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar os perfis.', err);
      }
    });
  }

  estaVinculado(perfilId: number): boolean {
    return this.vinculados().has(perfilId);
  }

  alternar(perfil: Perfil, evento: MatCheckboxChange): void {
    const marcar = evento.checked;
    this.marcarSalvando(perfil.id, true);

    const requisicao = marcar
      ? this.usuarioService.vincularPerfil(this.usuario.id, perfil.id)
      : this.usuarioService.desvincularPerfil(this.usuario.id, perfil.id);

    requisicao.subscribe({
      next: () => {
        this.atualizarVinculados(perfil.id, marcar);
        this.marcarSalvando(perfil.id, false);
      },
      error: (err: unknown) => {
        this.marcarSalvando(perfil.id, false);
        evento.source.checked = !marcar;
        this.mostrarErro('Não foi possível atualizar os perfis.', err);
      }
    });
  }

  private atualizarVinculados(perfilId: number, marcar: boolean): void {
    const atual = new Set(this.vinculados());
    if (marcar) {
      atual.add(perfilId);
    } else {
      atual.delete(perfilId);
    }
    this.vinculados.set(atual);
  }

  private marcarSalvando(perfilId: number, valor: boolean): void {
    const atual = new Set(this.salvando());
    if (valor) {
      atual.add(perfilId);
    } else {
      atual.delete(perfilId);
    }
    this.salvando.set(atual);
  }

  private mostrarErro(mensagem: string, err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.snackBar.open(detail ?? mensagem, 'Fechar', { duration: 6000 });
  }
}
