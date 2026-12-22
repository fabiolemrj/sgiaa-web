import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Ambiente } from '../../ambientes/models/ambiente.models';
import { AmbienteService } from '../../ambientes/services/ambiente.service';
import { Instrutor } from '../../instrutores/models/instrutor.models';
import { InstrutorService } from '../../instrutores/services/instrutor.service';
import { Encontro, formatarHora } from '../models/agenda.models';
import { AgendaService } from '../services/agenda.service';

export interface EncontroFormData {
  programacaoId: number;
  disciplinaId: number;
  encontro?: Encontro;
  instrutorPadrao?: number | null;
  ambientePadrao?: number | null;
}

@Component({
  selector: 'app-encontro-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './encontro-form.component.html',
  styleUrl: './encontro-form.component.scss'
})
export class EncontroFormComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<EncontroFormComponent>);
  private readonly data = inject<EncontroFormData>(MAT_DIALOG_DATA);
  private readonly agendaService = inject(AgendaService);
  private readonly instrutorService = inject(InstrutorService);
  private readonly ambienteService = inject(AmbienteService);

  readonly isEdit = !!this.data.encontro;
  readonly loading = signal(false);
  readonly carregando = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly instrutores = signal<Instrutor[]>([]);
  readonly instrutorForaDaHabilitacaoId = signal<number | null>(null);
  readonly ambientes = signal<Ambiente[]>([]);

  readonly form = new FormGroup({
    data: new FormControl(this.data.encontro?.data ?? ''),
    horaInicio: new FormControl(
      this.data.encontro ? formatarHora(this.data.encontro.horaInicio) : ''
    ),
    horaFim: new FormControl(this.data.encontro ? formatarHora(this.data.encontro.horaFim) : ''),
    duracaoMinutos: new FormControl(this.data.encontro?.duracaoMinutos ?? null),
    instrutorId: new FormControl<number | null>(
      this.data.encontro?.instrutorId ?? this.data.instrutorPadrao ?? null
    ),
    ambienteId: new FormControl<number | null>(
      this.data.encontro?.ambienteId ?? this.data.ambientePadrao ?? null
    )
  });

  ngOnInit(): void {
    this.form.controls.data.setValidators(Validators.required);
    this.form.controls.horaInicio.setValidators(Validators.required);
    this.form.controls.horaFim.setValidators(Validators.required);
    if (!this.isEdit) {
      this.form.controls.duracaoMinutos.setValidators([Validators.required, Validators.min(1)]);
    }
    this.form.updateValueAndValidity();

    forkJoin({
      aptos: this.instrutorService.listarAptosPorDisciplina(this.data.disciplinaId),
      ambientes: this.ambienteService.listar(),
      instrutores: this.instrutorService.listar()
    }).subscribe({
      next: ({ aptos, ambientes, instrutores }) => {
        const habilitados = aptos.filter((i) => i.situacao === 1);
        const instrutorAtualId = this.form.controls.instrutorId.value;

        if (instrutorAtualId != null && !habilitados.some((i) => i.id === instrutorAtualId)) {
          if (this.isEdit) {
            const atual = instrutores.find((i) => i.id === instrutorAtualId);
            if (atual) {
              this.instrutorForaDaHabilitacaoId.set(atual.id);
              this.instrutores.set([atual, ...habilitados]);
            } else {
              this.instrutores.set(habilitados);
            }
          } else {
            this.form.controls.instrutorId.setValue(null);
            this.instrutores.set(habilitados);
          }
        } else {
          this.instrutores.set(habilitados);
        }

        this.ambientes.set(ambientes.filter((a) => a.situacao === 1));
        this.carregando.set(false);
      },
      error: () => {
        this.carregando.set(false);
        this.errorMessage.set('Não foi possível carregar instrutores e ambientes.');
      }
    });
  }

  rotuloInstrutor(instrutor: Instrutor): string {
    return this.instrutorForaDaHabilitacaoId() === instrutor.id
      ? `${instrutor.nomeCompleto} (sem habilitação)`
      : instrutor.nomeCompleto;
  }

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

    const horaInicioComSegundos = horaInicio.length === 5 ? `${horaInicio}:00` : horaInicio;
    const horaFimComSegundos = horaFim.length === 5 ? `${horaFim}:00` : horaFim;

    const requisicao: Observable<unknown> = this.isEdit
      ? this.agendaService.remanejarEncontro(this.data.encontro!.id, {
          data: this.form.value.data!,
          horaInicio: horaInicioComSegundos,
          horaFim: horaFimComSegundos,
          instrutorId: this.form.value.instrutorId ?? null,
          ambienteId: this.form.value.ambienteId ?? null
        })
      : this.agendaService.criarEncontro({
          programacaoId: this.data.programacaoId,
          data: this.form.value.data!,
          horaInicio: horaInicioComSegundos,
          horaFim: horaFimComSegundos,
          duracaoMinutos: this.form.value.duracaoMinutos!,
          instrutorId: this.form.value.instrutorId ?? null,
          ambienteId: this.form.value.ambienteId ?? null
        });

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar o encontro. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
