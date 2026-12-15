import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Instrutor, InstrutorPayload } from '../models/instrutor.models';
import { InstrutorService } from '../services/instrutor.service';

export interface InstrutorFormData {
  instrutor?: Instrutor;
}

@Component({
  selector: 'app-instrutor-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './instrutor-form.component.html',
  styleUrl: './instrutor-form.component.scss'
})
export class InstrutorFormComponent {
  readonly dialogRef = inject(MatDialogRef<InstrutorFormComponent>);
  private readonly data = inject<InstrutorFormData>(MAT_DIALOG_DATA);
  private readonly instrutorService = inject(InstrutorService);

  readonly isEdit = !!this.data.instrutor;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = new FormGroup({
    nomeCompleto: new FormControl(this.data.instrutor?.nomeCompleto ?? '', [
      Validators.required,
      Validators.maxLength(200)
    ]),
    emailCorporativo: new FormControl(this.data.instrutor?.emailCorporativo ?? '', [
      Validators.email
    ]),
    emailPessoal: new FormControl(this.data.instrutor?.emailPessoal ?? '', [Validators.email]),
    telefonePessoal: new FormControl(this.data.instrutor?.telefonePessoal ?? '', [
      Validators.maxLength(20)
    ]),
    telefoneAdicional: new FormControl(this.data.instrutor?.telefoneAdicional ?? '', [
      Validators.maxLength(20)
    ]),
    escolaridade: new FormControl(this.data.instrutor?.escolaridade ?? '', [
      Validators.maxLength(100)
    ]),
    possuiCertificacoes: new FormControl(this.data.instrutor?.possuiCertificacoes ?? false)
  });

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const payload: InstrutorPayload = {
      nomeCompleto: this.form.value.nomeCompleto!.trim(),
      emailCorporativo: this.form.value.emailCorporativo?.trim() || null,
      emailPessoal: this.form.value.emailPessoal?.trim() || null,
      telefonePessoal: this.form.value.telefonePessoal?.trim() || null,
      telefoneAdicional: this.form.value.telefoneAdicional?.trim() || null,
      escolaridade: this.form.value.escolaridade?.trim() || null,
      possuiCertificacoes: this.form.value.possuiCertificacoes ?? false
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.instrutorService.atualizar(this.data.instrutor!.id, payload)
      : this.instrutorService.criar(payload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar o instrutor. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
