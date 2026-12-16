import { Component, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Perfil, Permissao } from '../models/usuario.models';
import { UsuarioService } from '../services/usuario.service';

export interface PerfilPermissoesDialogData {
  perfil: Perfil;
}

@Component({
  selector: 'app-perfil-permissoes-dialog',
  imports: [
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>Permissões de {{ perfil.nome }}</h2>

    <mat-dialog-content>
      @if (loading()) {
        <div class="loading"><mat-spinner diameter="32" /></div>
      } @else if (permissoes().length === 0) {
        <p>Nenhuma permissão cadastrada.</p>
      } @else {
        <div class="lista">
          @for (permissao of permissoes(); track permissao.id) {
            <mat-checkbox
              [checked]="estaVinculada(permissao.id)"
              [disabled]="salvando().has(permissao.id)"
              (change)="alternar(permissao, $event)">
              <span class="nome">{{ permissao.nome }}</span>
              @if (permissao.descricao) {
                <span class="descricao">{{ permissao.descricao }}</span>
              }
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
        min-width: 360px;
      }

      .nome {
        font-weight: 500;
      }

      .descricao {
        display: block;
        font-size: 0.75rem;
        opacity: 0.7;
      }
    `
  ]
})
export class PerfilPermissoesDialogComponent {
  readonly perfil = inject<PerfilPermissoesDialogData>(MAT_DIALOG_DATA).perfil;
  private readonly usuarioService = inject(UsuarioService);
  private readonly snackBar = inject(MatSnackBar);

  readonly permissoes = signal<Permissao[]>([]);
  readonly loading = signal(true);
  readonly vinculadas = signal<Set<number>>(new Set());
  readonly salvando = signal<Set<number>>(new Set());

  constructor() {
    forkJoin({
      permissoes: this.usuarioService.listarPermissoes(),
      vinculadas: this.usuarioService.listarPermissoesDoPerfil(this.perfil.id)
    }).subscribe({
      next: ({ permissoes, vinculadas }) => {
        this.permissoes.set(permissoes);
        this.vinculadas.set(new Set(vinculadas.map((p) => p.id)));
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar as permissões.', err);
      }
    });
  }

  estaVinculada(permissaoId: number): boolean {
    return this.vinculadas().has(permissaoId);
  }

  alternar(permissao: Permissao, evento: MatCheckboxChange): void {
    const marcar = evento.checked;
    this.marcarSalvando(permissao.id, true);

    const requisicao = marcar
      ? this.usuarioService.vincularPermissao(this.perfil.id, permissao.id)
      : this.usuarioService.desvincularPermissao(this.perfil.id, permissao.id);

    requisicao.subscribe({
      next: () => {
        this.atualizarVinculadas(permissao.id, marcar);
        this.marcarSalvando(permissao.id, false);
      },
      error: (err: unknown) => {
        this.marcarSalvando(permissao.id, false);
        evento.source.checked = !marcar;
        this.mostrarErro('Não foi possível atualizar as permissões.', err);
      }
    });
  }

  private atualizarVinculadas(permissaoId: number, marcar: boolean): void {
    const atual = new Set(this.vinculadas());
    if (marcar) {
      atual.add(permissaoId);
    } else {
      atual.delete(permissaoId);
    }
    this.vinculadas.set(atual);
  }

  private marcarSalvando(permissaoId: number, valor: boolean): void {
    const atual = new Set(this.salvando());
    if (valor) {
      atual.add(permissaoId);
    } else {
      atual.delete(permissaoId);
    }
    this.salvando.set(atual);
  }

  private mostrarErro(mensagem: string, err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.snackBar.open(detail ?? mensagem, 'Fechar', { duration: 6000 });
  }
}
