import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FeriadoRecesso, FeriadoRecessoPayload } from '../models/feriado-recesso.models';
import { FeriadoRecessoService } from '../services/feriado-recesso.service';

export interface FeriadoRecessoFormData {
  feriado?: FeriadoRecesso;
}

function intervaloValido(grupo: AbstractControl): ValidationErrors | null {
  const inicio = grupo.get('dataInicio')?.value;
  const fim = grupo.get('dataFim')?.value;
  return inicio && fim && fim < inicio ? { intervaloInvalido: true } : null;
}

@Component({
  selector: 'app-feriado-recesso-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './feriado-recesso-form.component.html',
  styleUrl: './feriado-recesso-form.component.scss'
})
export class FeriadoRecessoFormComponent {
  readonly dialogRef = inject(MatDialogRef<FeriadoRecessoFormComponent>);
  private readonly data = inject<FeriadoRecessoFormData>(MAT_DIALOG_DATA);
  private readonly feriadoService = inject(FeriadoRecessoService);

  readonly isEdit = !!this.data.feriado;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = new FormGroup(
    {
      nome: new FormControl(this.data.feriado?.nome ?? '', [
        Validators.required,
        Validators.maxLength(150)
      ]),
      dataInicio: new FormControl(this.data.feriado?.dataInicio ?? '', [Validators.required]),
      dataFim: new FormControl(this.data.feriado?.dataFim ?? ''),
      descricao: new FormControl(this.data.feriado?.descricao ?? '', [Validators.maxLength(500)])
    },
    { validators: intervaloValido }
  );

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const payload: FeriadoRecessoPayload = {
      nome: this.form.value.nome!.trim(),
      dataInicio: this.form.value.dataInicio!,
      dataFim: this.form.value.dataFim?.trim() || null,
      descricao: this.form.value.descricao?.trim() || null
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.feriadoService.atualizar(this.data.feriado!.id, payload)
      : this.feriadoService.criar(payload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar o feriado/recesso. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
