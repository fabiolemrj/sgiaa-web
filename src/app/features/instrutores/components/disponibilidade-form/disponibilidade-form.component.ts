import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import {
  DIAS_SEMANA,
  DiaSemana,
  Disponibilidade,
  DisponibilidadePayload,
  PERIODOS_DIA,
  PeriodoDia
} from '../../models/instrutor.models';
import { InstrutorService } from '../../services/instrutor.service';

export interface DisponibilidadeFormData {
  instrutorId: number;
  item?: Disponibilidade;
}

@Component({
  selector: 'app-disponibilidade-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './disponibilidade-form.component.html',
  styleUrl: './disponibilidade-form.component.scss'
})
export class DisponibilidadeFormComponent {
  readonly dialogRef = inject(MatDialogRef<DisponibilidadeFormComponent>);
  private readonly data = inject<DisponibilidadeFormData>(MAT_DIALOG_DATA);
  private readonly instrutorService = inject(InstrutorService);

  readonly isEdit = !!this.data.item;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly diasSemana = DIAS_SEMANA;
  readonly periodosDia = PERIODOS_DIA;

  readonly form = new FormGroup({
    diaSemana: new FormControl<DiaSemana | null>(this.data.item?.diaSemana ?? null, [
      Validators.required
    ]),
    periodoDia: new FormControl<PeriodoDia | null>(this.data.item?.periodoDia ?? null, [
      Validators.required
    ]),
    horaInicio: new FormControl(this.data.item ? this.data.item.horaInicio.slice(0, 5) : '', [
      Validators.required
    ]),
    horaFim: new FormControl(this.data.item ? this.data.item.horaFim.slice(0, 5) : '', [
      Validators.required
    ])
  });

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    const horaInicio = this.form.value.horaInicio!;
    const horaFim = this.form.value.horaFim!;

    if (horaInicio >= horaFim) {
      this.errorMessage.set('A hora de início deve ser anterior à hora de término.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const payload: DisponibilidadePayload = {
      diaSemana: this.form.value.diaSemana!,
      periodoDia: this.form.value.periodoDia!,
      horaInicio: horaInicio.length === 5 ? `${horaInicio}:00` : horaInicio,
      horaFim: horaFim.length === 5 ? `${horaFim}:00` : horaFim
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.instrutorService.atualizarDisponibilidade(
          this.data.instrutorId,
          this.data.item!.id,
          payload
        )
      : this.instrutorService.criarDisponibilidade(this.data.instrutorId, payload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
