import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Instrutor } from '../../instrutores/models/instrutor.models';
import { InstrutorService } from '../../instrutores/services/instrutor.service';
import {
  TIPOS_OCORRENCIA_TURMA,
  TipoOcorrenciaTurma,
  TurmaOcorrencia,
  TurmaOcorrenciaPayload
} from '../models/turma-ocorrencia.models';
import { TurmaOcorrenciaService } from '../services/turma-ocorrencia.service';

export interface TurmaOcorrenciaFormData {
  turmaId: number;
  dataInicio: string;
  dataFim: string;
  ocorrencia?: TurmaOcorrencia;
}

@Component({
  selector: 'app-turma-ocorrencia-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './turma-ocorrencia-form.component.html',
  styleUrl: './turma-ocorrencia-form.component.scss'
})
export class TurmaOcorrenciaFormComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<TurmaOcorrenciaFormComponent>);
  private readonly data = inject<TurmaOcorrenciaFormData>(MAT_DIALOG_DATA);
  private readonly ocorrenciaService = inject(TurmaOcorrenciaService);
  private readonly instrutorService = inject(InstrutorService);
  private readonly destroyRef = inject(DestroyRef);

  readonly isEdit = !!this.data.ocorrencia;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly instrutores = signal<Instrutor[]>([]);
  readonly carregandoInstrutores = signal(true);
  readonly tipos = TIPOS_OCORRENCIA_TURMA;
  readonly tipoSelecionado = signal<TipoOcorrenciaTurma | null>(
    this.data.ocorrencia?.tipo ?? null
  );
  readonly dataInicio = this.data.dataInicio;
  readonly dataFim = this.data.dataFim;

  readonly form = new FormGroup(
    {
      tipo: new FormControl<TipoOcorrenciaTurma | null>(this.data.ocorrencia?.tipo ?? null, [
        Validators.required
      ]),
      dataOcorrencia: new FormControl(this.data.ocorrencia?.dataOcorrencia ?? '', [
        Validators.required
      ]),
      descricao: new FormControl(this.data.ocorrencia?.descricao ?? '', [
        Validators.required,
        Validators.maxLength(2000)
      ]),
      pontuacao: new FormControl<number | null>(this.data.ocorrencia?.pontuacao ?? null),
      instrutorId: new FormControl<number | null>(this.data.ocorrencia?.instrutorId ?? null)
    },
    {
      validators: (grupo) => {
        const dataOcorrencia = grupo.get('dataOcorrencia')?.value as string | null;
        if (!dataOcorrencia) {
          return null;
        }
        return dataOcorrencia < this.data.dataInicio || dataOcorrencia > this.data.dataFim
          ? { dataForaPeriodo: true }
          : null;
      }
    }
  );

  constructor() {
    this.aplicarValidadoresPorTipo(this.form.controls.tipo.value);
    this.form.controls.tipo.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((tipo) => {
        this.tipoSelecionado.set(tipo);
        this.aplicarValidadoresPorTipo(tipo);
      });
  }

  ngOnInit(): void {
    this.instrutorService.listar().subscribe({
      next: (instrutores) => {
        this.instrutores.set(instrutores);
        this.carregandoInstrutores.set(false);
      },
      error: () => this.carregandoInstrutores.set(false)
    });
  }

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const tipo = this.form.value.tipo!;
    const payload: TurmaOcorrenciaPayload = {
      tipo,
      dataOcorrencia: this.form.value.dataOcorrencia!,
      descricao: (this.form.value.descricao ?? '').trim(),
      pontuacao: tipo === 5 ? this.form.value.pontuacao! : null,
      instrutorId: this.form.value.instrutorId ?? null
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.ocorrenciaService.atualizar(
          this.data.turmaId,
          this.data.ocorrencia!.id,
          payload
        )
      : this.ocorrenciaService.criar(this.data.turmaId, payload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar a ocorrência. Tente novamente.');
        this.loading.set(false);
      }
    });
  }

  private aplicarValidadoresPorTipo(tipo: TipoOcorrenciaTurma | null): void {
    const pontuacao = this.form.controls.pontuacao;
    const instrutorId = this.form.controls.instrutorId;

    if (tipo === 5) {
      pontuacao.setValidators([Validators.required, Validators.min(0), Validators.max(10)]);
      instrutorId.setValidators([Validators.required]);
    } else {
      pontuacao.clearValidators();
      pontuacao.setValue(null, { emitEvent: false });
      instrutorId.clearValidators();
    }

    pontuacao.updateValueAndValidity();
    instrutorId.updateValueAndValidity();
  }
}
