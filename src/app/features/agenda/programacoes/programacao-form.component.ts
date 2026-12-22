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
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Ambiente } from '../../ambientes/models/ambiente.models';
import { AmbienteService } from '../../ambientes/services/ambiente.service';
import { Curso } from '../../cursos/models/curso.models';
import { CursoService } from '../../cursos/services/curso.service';
import { Disciplina } from '../../disciplinas/models/disciplina.models';
import { DisciplinaService } from '../../disciplinas/services/disciplina.service';
import { Instrutor } from '../../instrutores/models/instrutor.models';
import { InstrutorService } from '../../instrutores/services/instrutor.service';
import { Modulo } from '../../modulos/models/modulo.models';
import { ModuloService } from '../../modulos/services/modulo.service';
import { Turma } from '../../turmas/models/turma.models';
import { TurmaService } from '../../turmas/services/turma.service';
import {
  DiaSemana,
  DIAS_SEMANA,
  formatarHora,
  Programacao
} from '../models/agenda.models';
import { AgendaService } from '../services/agenda.service';

export interface ProgramacaoFormData {
  programacao?: Programacao;
}

function validarDiasSemana(control: AbstractControl): ValidationErrors | null {
  const dias = control.value as DiaSemana[];
  return dias && dias.length > 0 ? null : { required: true };
}

@Component({
  selector: 'app-programacao-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './programacao-form.component.html',
  styleUrl: './programacao-form.component.scss'
})
export class ProgramacaoFormComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<ProgramacaoFormComponent>);
  private readonly data = inject<ProgramacaoFormData>(MAT_DIALOG_DATA);
  private readonly agendaService = inject(AgendaService);
  private readonly cursoService = inject(CursoService);
  private readonly moduloService = inject(ModuloService);
  private readonly disciplinaService = inject(DisciplinaService);
  private readonly turmaService = inject(TurmaService);
  private readonly instrutorService = inject(InstrutorService);
  private readonly ambienteService = inject(AmbienteService);

  readonly isEdit = !!this.data.programacao;
  readonly loading = signal(false);
  readonly carregando = signal(true);
  readonly errorMessage = signal<string | null>(null);

  readonly cursos = signal<Curso[]>([]);
  readonly modulos = signal<Modulo[]>([]);
  readonly disciplinas = signal<Disciplina[]>([]);
  readonly turmas = signal<Turma[]>([]);
  readonly instrutores = signal<Instrutor[]>([]);
  readonly carregandoInstrutores = signal(false);
  readonly ambientes = signal<Ambiente[]>([]);
  readonly diasSemana = DIAS_SEMANA;

  private instrutorAtual: Instrutor | null = null;
  private instrutorAtualSemHabilitacaoId: number | null = null;
  private carregamentoInstrutoresSeq = 0;

  readonly form = new FormGroup({
    cursoId: new FormControl<number | null>(null),
    moduloId: new FormControl<number | null>(null),
    disciplinaId: new FormControl<number | null>(null),
    turmaId: new FormControl<number | null>(null),
    instrutorId: new FormControl<number | null>(null),
    ambienteId: new FormControl<number | null>(null),
    dataInicial: new FormControl(''),
    dataFinal: new FormControl(''),
    diasSemana: new FormControl<DiaSemana[]>([], { nonNullable: true }),
    horaInicio: new FormControl(''),
    horaFim: new FormControl('')
  });

  get modulosFiltrados(): Modulo[] {
    const cursoId = this.form.controls.cursoId.value;
    return cursoId != null
      ? this.modulos().filter((m) => m.cursoId === cursoId && m.situacao === 1)
      : [];
  }

  get disciplinasFiltradas(): Disciplina[] {
    const moduloId = this.form.controls.moduloId.value;
    return moduloId != null
      ? this.disciplinas().filter((d) => d.moduloId === moduloId && d.situacao === 1)
      : [];
  }

  get semInstrutoresHabilitados(): boolean {
    return (
      this.form.controls.disciplinaId.value != null &&
      !this.carregandoInstrutores() &&
      this.instrutores().length === 0
    );
  }

  rotuloInstrutor(instrutor: Instrutor): string {
    return this.instrutorAtualSemHabilitacaoId === instrutor.id
      ? `${instrutor.nomeCompleto} (sem habilitação)`
      : instrutor.nomeCompleto;
  }

  ngOnInit(): void {
    const programacao = this.data.programacao;

    if (!this.isEdit) {
      this.form.controls.cursoId.setValidators(Validators.required);
      this.form.controls.moduloId.setValidators(Validators.required);
      this.form.controls.disciplinaId.setValidators(Validators.required);
      this.form.controls.turmaId.setValidators(Validators.required);
    }

    this.form.controls.dataInicial.setValidators(Validators.required);
    this.form.controls.dataFinal.setValidators(Validators.required);
    this.form.controls.diasSemana.setValidators(validarDiasSemana);
    this.form.controls.horaInicio.setValidators(Validators.required);
    this.form.controls.horaFim.setValidators(Validators.required);

    if (programacao) {
      this.form.patchValue({
        cursoId: programacao.cursoId,
        moduloId: programacao.moduloId,
        disciplinaId: programacao.disciplinaId,
        turmaId: programacao.turmaId,
        instrutorId: programacao.instrutorId,
        ambienteId: programacao.ambienteId,
        dataInicial: programacao.dataInicial,
        dataFinal: programacao.dataFinal,
        diasSemana: [...programacao.diasSemana],
        horaInicio: formatarHora(programacao.horaInicio),
        horaFim: formatarHora(programacao.horaFim)
      });
    }

    forkJoin({
      cursos: this.cursoService.listar(),
      modulos: this.moduloService.listar(),
      disciplinas: this.disciplinaService.listar(),
      turmas: this.turmaService.listar(),
      instrutores: this.instrutorService.listar(),
      ambientes: this.ambienteService.listar()
    }).subscribe({
      next: ({ cursos, modulos, disciplinas, turmas, instrutores, ambientes }) => {
        this.cursos.set(cursos.filter((c) => c.situacao === 1));
        this.modulos.set(modulos);
        this.disciplinas.set(disciplinas);
        this.turmas.set(turmas.filter((t) => t.situacao === 1));
        this.ambientes.set(ambientes.filter((a) => a.situacao === 1));
        this.instrutorAtual =
          programacao?.instrutorId != null
            ? (instrutores.find((i) => i.id === programacao.instrutorId) ?? null)
            : null;
        this.carregando.set(false);

        if (programacao) {
          this.carregarInstrutoresHabilitados(programacao.disciplinaId);
        }
      },
      error: () => {
        this.carregando.set(false);
        this.errorMessage.set('Não foi possível carregar os dados de referência.');
      }
    });
  }

  aoMudarCurso(): void {
    this.form.controls.moduloId.reset();
    this.form.controls.disciplinaId.reset();
    this.aoMudarDisciplina();
  }

  aoMudarModulo(): void {
    this.form.controls.disciplinaId.reset();
    this.aoMudarDisciplina();
  }

  aoMudarDisciplina(): void {
    this.form.controls.instrutorId.setValue(null);
    this.carregarInstrutoresHabilitados(this.form.controls.disciplinaId.value);
  }

  private carregarInstrutoresHabilitados(disciplinaId: number | null): void {
    const seq = ++this.carregamentoInstrutoresSeq;

    if (disciplinaId == null) {
      this.instrutorAtualSemHabilitacaoId = null;
      this.instrutores.set([]);
      return;
    }

    this.carregandoInstrutores.set(true);
    this.instrutorService.listarAptosPorDisciplina(disciplinaId).subscribe({
      next: (aptos) => {
        if (seq !== this.carregamentoInstrutoresSeq) {
          return;
        }
        const atual = this.instrutorAtual;
        if (atual && !aptos.some((i) => i.id === atual.id)) {
          this.instrutorAtualSemHabilitacaoId = atual.id;
          this.instrutores.set([atual, ...aptos]);
        } else {
          this.instrutorAtualSemHabilitacaoId = null;
          this.instrutores.set(aptos);
        }
        this.carregandoInstrutores.set(false);
      },
      error: () => {
        if (seq !== this.carregamentoInstrutoresSeq) {
          return;
        }
        this.carregandoInstrutores.set(false);
        this.errorMessage.set('Não foi possível carregar os instrutores habilitados.');
      }
    });
  }

  alternarDia(dia: DiaSemana, marcado: boolean): void {
    const atual = new Set(this.form.controls.diasSemana.value ?? []);
    if (marcado) {
      atual.add(dia);
    } else {
      atual.delete(dia);
    }
    this.form.controls.diasSemana.setValue([...atual].sort((a, b) => a - b));
    this.form.controls.diasSemana.markAsTouched();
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

    const base = {
      instrutorId: this.form.value.instrutorId ?? null,
      ambienteId: this.form.value.ambienteId ?? null,
      dataInicial: this.form.value.dataInicial!,
      dataFinal: this.form.value.dataFinal!,
      diasSemana: [...(this.form.value.diasSemana ?? [])],
      horaInicio: horaInicio.length === 5 ? `${horaInicio}:00` : horaInicio,
      horaFim: horaFim.length === 5 ? `${horaFim}:00` : horaFim
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.agendaService.atualizarProgramacao(this.data.programacao!.id, base)
      : this.agendaService.criarProgramacao({
          cursoId: this.form.value.cursoId!,
          moduloId: this.form.value.moduloId!,
          disciplinaId: this.form.value.disciplinaId!,
          turmaId: this.form.value.turmaId!,
          ...base
        });

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar a programação. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
