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
import { PeriodoLetivo, PeriodoLetivoPayload } from '../models/periodo-letivo.models';
import { PeriodoLetivoService } from '../services/periodo-letivo.service';

export interface PeriodoLetivoFormData {
  periodo?: PeriodoLetivo;
}

function intervaloValido(grupo: AbstractControl): ValidationErrors | null {
  const inicio = grupo.get('dataInicial')?.value;
  const fim = grupo.get('dataFinal')?.value;
  return inicio && fim && fim < inicio ? { intervaloInvalido: true } : null;
}

@Component({
  selector: 'app-periodo-letivo-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './periodo-letivo-form.component.html',
  styleUrl: './periodo-letivo-form.component.scss'
})
export class PeriodoLetivoFormComponent {
  readonly dialogRef = inject(MatDialogRef<PeriodoLetivoFormComponent>);
  private readonly data = inject<PeriodoLetivoFormData>(MAT_DIALOG_DATA);
  private readonly periodoService = inject(PeriodoLetivoService);

  readonly isEdit = !!this.data.periodo;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = new FormGroup(
    {
      nome: new FormControl(this.data.periodo?.nome ?? '', [
        Validators.required,
        Validators.maxLength(150)
      ]),
      dataInicial: new FormControl(this.data.periodo?.dataInicial ?? '', [Validators.required]),
      dataFinal: new FormControl(this.data.periodo?.dataFinal ?? '', [Validators.required])
    },
    { validators: intervaloValido }
  );

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const payload: PeriodoLetivoPayload = {
      nome: this.form.value.nome!.trim(),
      dataInicial: this.form.value.dataInicial!,
      dataFinal: this.form.value.dataFinal!
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.periodoService.atualizar(this.data.periodo!.id, payload)
      : this.periodoService.criar(payload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar o período letivo. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
