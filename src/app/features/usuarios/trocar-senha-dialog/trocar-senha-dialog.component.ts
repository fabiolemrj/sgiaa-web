import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Usuario } from '../models/usuario.models';
import { UsuarioService } from '../services/usuario.service';

@Component({
  selector: 'app-trocar-senha-dialog',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>Trocar senha de {{ usuario.nome }}</h2>

    <mat-dialog-content>
      <form (ngSubmit)="salvar()" class="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nova senha</mat-label>
          <input matInput type="password" autocomplete="new-password" [formControl]="senha" />
          @if (senha.hasError('required')) {
            <mat-error>Informe a nova senha</mat-error>
          }
        </mat-form-field>

        @if (errorMessage()) {
          <div class="error">{{ errorMessage() }}</div>
        }
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button [disabled]="loading()" (click)="dialogRef.close(false)">Cancelar</button>
      <button mat-flat-button color="primary" [disabled]="loading()" (click)="salvar()">
        @if (loading()) {
          <mat-spinner diameter="20" />
        } @else {
          <span>Salvar</span>
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .form {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        min-width: 320px;
        padding-top: 0.5rem;
      }

      .full-width {
        width: 100%;
      }

      .error {
        color: #b3261e;
        font-size: 0.85rem;
      }
    `
  ]
})
export class TrocarSenhaDialogComponent {
  readonly usuario = inject<Usuario>(MAT_DIALOG_DATA);
  private readonly usuarioService = inject(UsuarioService);
  readonly dialogRef = inject(MatDialogRef<TrocarSenhaDialogComponent>);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly senha = new FormControl('', [Validators.required]);

  salvar(): void {
    if (this.senha.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.usuarioService.trocarSenha(this.usuario.id, this.senha.value!).subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível alterar a senha.');
        this.loading.set(false);
      }
    });
  }
}
