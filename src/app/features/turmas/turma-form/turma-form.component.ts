import { Component, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Curso } from '../../cursos/models/curso.models';
import { CursoService } from '../../cursos/services/curso.service';
import { PeriodoLetivo } from '../../periodos-letivos/models/periodo-letivo.models';
import { PeriodoLetivoService } from '../../periodos-letivos/services/periodo-letivo.service';
import { CriarTurmaPayload, Turma, TurmaPayload } from '../models/turma.models';
import { TurmaService } from '../services/turma.service';

export interface TurmaFormData {
  turma?: Turma;
}

function intervaloValido(grupo: AbstractControl): ValidationErrors | null {
  const inicio = grupo.get('dataInicio')?.value;
  const fim = grupo.get('dataFim')?.value;
  return inicio && fim && fim < inicio ? { intervaloInvalido: true } : null;
}

@Component({
  selector: 'app-turma-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './turma-form.component.html',
  styleUrl: './turma-form.component.scss'
})
export class TurmaFormComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<TurmaFormComponent>);
  private readonly data = inject<TurmaFormData>(MAT_DIALOG_DATA);
  private readonly turmaService = inject(TurmaService);
  private readonly cursoService = inject(CursoService);
  private readonly periodoService = inject(PeriodoLetivoService);

  readonly isEdit = !!this.data.turma;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly cursos = signal<Curso[]>([]);
  readonly periodos = signal<PeriodoLetivo[]>([]);
  readonly carregandoReferencias = signal(true);

  readonly form = new FormGroup(
    {
      codigo: new FormControl(this.data.turma?.codigo ?? '', [
        Validators.required,
        Validators.maxLength(50)
      ]),
      cursoId: new FormControl(
        { value: this.data.turma?.cursoId ?? null, disabled: this.isEdit },
        [Validators.required]
      ),
      periodoLetivoId: new FormControl(this.data.turma?.periodoLetivoId ?? null),
      dataInicio: new FormControl(this.data.turma?.dataInicio ?? '', [Validators.required]),
      dataFim: new FormControl(this.data.turma?.dataFim ?? '', [Validators.required]),
      quantidadeAlunos: new FormControl(this.data.turma?.quantidadeAlunos ?? null, [
        Validators.required,
        Validators.min(0)
      ])
    },
    { validators: intervaloValido }
  );

  ngOnInit(): void {
    forkJoin([this.cursoService.listar(), this.periodoService.listar()]).subscribe({
      next: ([cursos, periodos]) => {
        this.cursos.set(cursos);
        this.periodos.set(periodos);
        this.carregandoReferencias.set(false);
      },
      error: () => this.carregandoReferencias.set(false)
    });
  }

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const base: TurmaPayload = {
      codigo: this.form.value.codigo!.trim(),
      dataInicio: this.form.value.dataInicio!,
      dataFim: this.form.value.dataFim!,
      quantidadeAlunos: this.form.value.quantidadeAlunos!,
      periodoLetivoId: this.form.value.periodoLetivoId ?? null
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.turmaService.atualizar(this.data.turma!.id, base)
      : this.turmaService.criar({
          ...base,
          cursoId: this.form.get('cursoId')!.value as number
        } satisfies CriarTurmaPayload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar a turma. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
