import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CriarUsuarioPayload, Usuario, UsuarioPayload } from '../models/usuario.models';
import { UsuarioService } from '../services/usuario.service';

export interface UsuarioFormData {
  usuario?: Usuario;
}

@Component({
  selector: 'app-usuario-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './usuario-form.component.html',
  styleUrl: './usuario-form.component.scss'
})
export class UsuarioFormComponent {
  readonly dialogRef = inject(MatDialogRef<UsuarioFormComponent>);
  private readonly data = inject<UsuarioFormData>(MAT_DIALOG_DATA);
  private readonly usuarioService = inject(UsuarioService);

  readonly isEdit = !!this.data.usuario;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = new FormGroup({
    nome: new FormControl(this.data.usuario?.nome ?? '', [
      Validators.required,
      Validators.maxLength(200)
    ]),
    email: new FormControl(this.data.usuario?.email ?? '', [
      Validators.required,
      Validators.email,
      Validators.maxLength(200)
    ]),
    senha: new FormControl('', this.isEdit ? [] : [Validators.required])
  });

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const nome = this.form.value.nome!.trim();
    const email = this.form.value.email!.trim();

    const requisicao: Observable<unknown> = this.isEdit
      ? this.usuarioService.atualizar(this.data.usuario!.id, { nome, email } satisfies UsuarioPayload)
      : this.usuarioService.criar({
          nome,
          email,
          senha: this.form.value.senha!
        } satisfies CriarUsuarioPayload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar o usuário.');
        this.loading.set(false);
      }
    });
  }
}
