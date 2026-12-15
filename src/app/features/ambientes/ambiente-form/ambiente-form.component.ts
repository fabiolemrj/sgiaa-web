import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Ambiente, AmbientePayload } from '../models/ambiente.models';
import { AmbienteService } from '../services/ambiente.service';

export interface AmbienteFormData {
  ambiente?: Ambiente;
}

@Component({
  selector: 'app-ambiente-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './ambiente-form.component.html',
  styleUrl: './ambiente-form.component.scss'
})
export class AmbienteFormComponent {
  readonly dialogRef = inject(MatDialogRef<AmbienteFormComponent>);
  private readonly data = inject<AmbienteFormData>(MAT_DIALOG_DATA);
  private readonly ambienteService = inject(AmbienteService);

  readonly isEdit = !!this.data.ambiente;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = new FormGroup({
    nome: new FormControl(this.data.ambiente?.nome ?? '', [
      Validators.required,
      Validators.maxLength(150)
    ]),
    capacidadeMaxima: new FormControl(this.data.ambiente?.capacidadeMaxima ?? null, [
      Validators.required,
      Validators.min(1)
    ]),
    descricao: new FormControl(this.data.ambiente?.descricao ?? '', [Validators.maxLength(500)])
  });

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const payload: AmbientePayload = {
      nome: this.form.value.nome!.trim(),
      capacidadeMaxima: this.form.value.capacidadeMaxima!,
      descricao: this.form.value.descricao?.trim() || null
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.ambienteService.atualizar(this.data.ambiente!.id, payload)
      : this.ambienteService.criar(payload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar o ambiente. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
