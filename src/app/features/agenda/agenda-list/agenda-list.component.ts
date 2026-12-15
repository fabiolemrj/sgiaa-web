import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Curso } from '../../cursos/models/curso.models';
import { CursoService } from '../../cursos/services/curso.service';
import { Disciplina } from '../../disciplinas/models/disciplina.models';
import { DisciplinaService } from '../../disciplinas/services/disciplina.service';
import { Instrutor } from '../../instrutores/models/instrutor.models';
import { InstrutorService } from '../../instrutores/services/instrutor.service';
import { Turma } from '../../turmas/models/turma.models';
import { TurmaService } from '../../turmas/services/turma.service';
import {
  AgendaFiltros,
  AgendaItem,
  formatarHora,
  rotuloSituacaoEncontro
} from '../models/agenda.models';
import { AgendaService } from '../services/agenda.service';

@Component({
  selector: 'app-agenda-list',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTableModule
  ],
  templateUrl: './agenda-list.component.html',
  styleUrl: './agenda-list.component.scss'
})
export class AgendaListComponent implements OnInit {
  private readonly agendaService = inject(AgendaService);
  private readonly cursoService = inject(CursoService);
  private readonly disciplinaService = inject(DisciplinaService);
  private readonly instrutorService = inject(InstrutorService);
  private readonly turmaService = inject(TurmaService);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<AgendaItem>([]);
  readonly displayedColumns = [
    'data',
    'horario',
    'curso',
    'disciplina',
    'turma',
    'instrutor',
    'ambiente',
    'situacao'
  ];
  readonly loading = signal(true);

  readonly cursos = signal<Curso[]>([]);
  readonly disciplinas = signal<Disciplina[]>([]);
  readonly instrutores = signal<Instrutor[]>([]);
  readonly turmas = signal<Turma[]>([]);

  readonly filtros = new FormGroup({
    dataInicio: new FormControl(''),
    dataFim: new FormControl(''),
    cursoId: new FormControl<number | null>(null),
    disciplinaId: new FormControl<number | null>(null),
    instrutorId: new FormControl<number | null>(null),
    turmaId: new FormControl<number | null>(null)
  });

  readonly situacaoRotulo = rotuloSituacaoEncontro;
  readonly hora = formatarHora;

  ngOnInit(): void {
    forkJoin({
      cursos: this.cursoService.listar(),
      disciplinas: this.disciplinaService.listar(),
      instrutores: this.instrutorService.listar(),
      turmas: this.turmaService.listar()
    }).subscribe({
      next: ({ cursos, disciplinas, instrutores, turmas }) => {
        this.cursos.set(cursos.filter((c) => c.situacao === 1));
        this.disciplinas.set(disciplinas.filter((d) => d.situacao === 1));
        this.instrutores.set(instrutores);
        this.turmas.set(turmas);
        this.consultar();
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar os filtros da agenda.', err);
      }
    });
  }

  consultar(): void {
    this.loading.set(true);
    const f = this.filtros.value;
    const filtros: AgendaFiltros = {
      dataInicio: f.dataInicio || null,
      dataFim: f.dataFim || null,
      cursoId: f.cursoId ?? null,
      disciplinaId: f.disciplinaId ?? null,
      instrutorId: f.instrutorId ?? null,
      turmaId: f.turmaId ?? null
    };

    this.agendaService.consultar(filtros).subscribe({
      next: (itens) => {
        this.dataSource.data = itens;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível consultar a agenda.', err);
      }
    });
  }

  limpar(): void {
    this.filtros.reset();
    this.consultar();
  }

  hoje(): void {
    const hoje = new Date();
    this.filtros.patchValue({ dataInicio: this.dataISO(hoje), dataFim: this.dataISO(hoje) });
    this.consultar();
  }

  semana(): void {
    const hoje = new Date();
    const diaSemana = hoje.getDay();
    const seg = new Date(hoje);
    seg.setDate(hoje.getDate() - ((diaSemana + 6) % 7));
    const dom = new Date(seg);
    dom.setDate(seg.getDate() + 6);
    this.filtros.patchValue({ dataInicio: this.dataISO(seg), dataFim: this.dataISO(dom) });
    this.consultar();
  }

  mes(): void {
    const hoje = new Date();
    const primeiro = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const ultimo = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
    this.filtros.patchValue({ dataInicio: this.dataISO(primeiro), dataFim: this.dataISO(ultimo) });
    this.consultar();
  }

  private dataISO(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  private mostrarErro(mensagem: string, err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.snackBar.open(detail ?? mensagem, 'Fechar', { duration: 6000 });
  }
}
