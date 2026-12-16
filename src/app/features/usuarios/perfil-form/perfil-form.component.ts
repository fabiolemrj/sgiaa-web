import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Perfil, PerfilPayload } from '../models/usuario.models';
import { UsuarioService } from '../services/usuario.service';

export interface PerfilFormData {
  perfil?: Perfil;
}

@Component({
  selector: 'app-perfil-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Editar perfil' : 'Novo perfil' }}</h2>

    <mat-dialog-content>
      <form [formGroup]="form" (ngSubmit)="salvar()" class="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nome</mat-label>
          <input matInput formControlName="nome" maxlength="150" />
          @if (form.controls.nome.hasError('required')) {
            <mat-error>Informe o nome</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Descrição</mat-label>
          <textarea matInput rows="2" maxlength="500" formControlName="descricao"></textarea>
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
          <span>{{ isEdit ? 'Salvar' : 'Criar' }}</span>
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
        min-width: 360px;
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
export class PerfilFormComponent {
  readonly dialogRef = inject(MatDialogRef<PerfilFormComponent>);
  private readonly data = inject<PerfilFormData>(MAT_DIALOG_DATA);
  private readonly usuarioService = inject(UsuarioService);

  readonly isEdit = !!this.data.perfil;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = new FormGroup({
    nome: new FormControl(this.data.perfil?.nome ?? '', [
      Validators.required,
      Validators.maxLength(150)
    ]),
    descricao: new FormControl(this.data.perfil?.descricao ?? '', [Validators.maxLength(500)])
  });

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const payload: PerfilPayload = {
      nome: this.form.value.nome!.trim(),
      descricao: this.form.value.descricao?.trim() || null
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.usuarioService.atualizarPerfil(this.data.perfil!.id, payload)
      : this.usuarioService.criarPerfil(payload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar o perfil.');
        this.loading.set(false);
      }
    });
  }
}
