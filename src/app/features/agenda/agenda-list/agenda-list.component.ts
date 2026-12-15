import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Curso } from '../../cursos/models/curso.models';
import { CursoService } from '../../cursos/services/curso.service';
import { Disciplina } from '../../disciplinas/models/disciplina.models';
import { DisciplinaService } from '../../disciplinas/services/disciplina.service';
import { Instrutor } from '../../instrutores/models/instrutor.models';
import { InstrutorService } from '../../instrutores/services/instrutor.service';
import { Turma } from '../../turmas/models/turma.models';
import { TurmaService } from '../../turmas/services/turma.service';
import { AgendaItem, formatarHora, rotuloSituacaoEncontro } from '../models/agenda.models';
import { AgendaService } from '../services/agenda.service';
import { AgendaEventoDialogComponent } from './agenda-evento-dialog.component';

type ModoAgenda = 'dia' | 'semana' | 'mes';

interface CelulaDia {
  chave: string;
  dia: number;
  noMesAtual: boolean;
  hoje: boolean;
  diaSemana: number;
}

const DIAS_SEMANA_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

@Component({
  selector: 'app-agenda-list',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule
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
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(true);
  readonly itens = signal<AgendaItem[]>([]);
  readonly exibicao = signal<'calendario' | 'lista'>('calendario');
  readonly modo = signal<ModoAgenda>('mes');
  readonly ancora = signal<Date>(new Date());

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

  private primeiraCarga = true;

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

  readonly diasSemanaCurto = DIAS_SEMANA_CURTO;
  readonly hora = formatarHora;
  readonly situacaoRotulo = rotuloSituacaoEncontro;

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
        this.carregar();
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar os filtros da agenda.', err);
      }
    });
  }

  periodo(): { inicio: Date; fim: Date; rotulo: string } {
    const ancora = this.ancora();
    const modo = this.modo();

    if (modo === 'dia') {
      return { inicio: ancora, fim: ancora, rotulo: this.dataLonga(ancora) };
    }

    if (modo === 'semana') {
      const seg = this.inicioSemana(ancora);
      const dom = new Date(seg);
      dom.setDate(seg.getDate() + 6);
      return { inicio: seg, fim: dom, rotulo: `${this.dataCurta(seg)} – ${this.dataCurta(dom)}` };
    }

    const primeiro = new Date(ancora.getFullYear(), ancora.getMonth(), 1);
    const ultimo = new Date(ancora.getFullYear(), ancora.getMonth() + 1, 0);
    return { inicio: primeiro, fim: ultimo, rotulo: this.mesAno(ancora) };
  }

  mudarModo(modo: ModoAgenda): void {
    this.modo.set(modo);
    this.carregar();
  }

  mudarExibicao(exibicao: 'calendario' | 'lista'): void {
    this.exibicao.set(exibicao);
    this.carregar();
  }

  hojeLista(): void {
    const hoje = new Date();
    this.filtros.patchValue({ dataInicio: this.dataISO(hoje), dataFim: this.dataISO(hoje) });
    this.carregar();
  }

  semanaLista(): void {
    const seg = this.inicioSemana(new Date());
    const dom = new Date(seg);
    dom.setDate(seg.getDate() + 6);
    this.filtros.patchValue({ dataInicio: this.dataISO(seg), dataFim: this.dataISO(dom) });
    this.carregar();
  }

  mesLista(): void {
    const hoje = new Date();
    const primeiro = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const ultimo = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
    this.filtros.patchValue({ dataInicio: this.dataISO(primeiro), dataFim: this.dataISO(ultimo) });
    this.carregar();
  }

  anterior(): void {
    this.deslocar(-1);
    this.carregar();
  }

  proximo(): void {
    this.deslocar(1);
    this.carregar();
  }

  hoje(): void {
    this.ancora.set(new Date());
    this.carregar();
  }

  celulas(): CelulaDia[] {
    const { inicio } = this.periodo();
    const modo = this.modo();

    if (modo === 'dia') {
      return [this.celula(inicio, true)];
    }

    if (modo === 'semana') {
      const celulas: CelulaDia[] = [];
      for (let i = 0; i < 7; i++) {
        const dia = new Date(inicio);
        dia.setDate(inicio.getDate() + i);
        celulas.push(this.celula(dia, true));
      }
      return celulas;
    }

    const primeiro = inicio;
    const primeiroDaSemana = this.inicioSemana(primeiro);
    const celulas: CelulaDia[] = [];
    for (let i = 0; i < 42; i++) {
      const dia = new Date(primeiroDaSemana);
      dia.setDate(primeiroDaSemana.getDate() + i);
      const noMes = dia.getMonth() === primeiro.getMonth() && dia.getFullYear() === primeiro.getFullYear();
      celulas.push(this.celula(dia, noMes));
    }
    return celulas;
  }

  eventosPorDia(): Map<string, AgendaItem[]> {
    const mapa = new Map<string, AgendaItem[]>();
    for (const item of this.itens()) {
      const lista = mapa.get(item.data) ?? [];
      lista.push(item);
      mapa.set(item.data, lista);
    }
    for (const lista of mapa.values()) {
      lista.sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
    }
    return mapa;
  }

  eventosDoDia(chave: string): AgendaItem[] {
    return this.eventosPorDia().get(chave) ?? [];
  }

  irParaDia(chave: string): void {
    const [ano, mes, dia] = chave.split('-').map(Number);
    this.ancora.set(new Date(ano, mes - 1, dia));
    this.modo.set('dia');
    this.carregar();
  }

  aoClicarEvento(item: AgendaItem): void {
    this.agendaService.obterEncontro(item.encontroId).subscribe({
      next: (encontro) => {
        const ref = this.dialog.open(AgendaEventoDialogComponent, {
          width: '480px',
          data: { item, encontro }
        });

        ref.afterClosed().subscribe((atualizado) => {
          if (atualizado) {
            this.carregar();
          }
        });
      },
      error: (err) => this.mostrarErro('Não foi possível carregar o encontro.', err)
    });
  }

  limparFiltros(): void {
    this.filtros.reset();
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    const f = this.filtros.value;

    const dataInicio =
      this.exibicao() === 'calendario' ? this.dataISO(this.periodo().inicio) : f.dataInicio || null;
    const dataFim =
      this.exibicao() === 'calendario' ? this.dataISO(this.periodo().fim) : f.dataFim || null;

    this.agendaService
      .consultar({
        dataInicio,
        dataFim,
        cursoId: f.cursoId ?? null,
        disciplinaId: f.disciplinaId ?? null,
        instrutorId: f.instrutorId ?? null,
        turmaId: f.turmaId ?? null
      })
      .subscribe({
        next: (itens) => {
          this.itens.set(itens);
          this.dataSource.data = itens;
          this.loading.set(false);

          if (this.primeiraCarga) {
            this.primeiraCarga = false;
            if (itens.length === 0) {
              this.pularParaEncontros();
            }
          }
        },
        error: (err) => {
          this.loading.set(false);
          this.mostrarErro('Não foi possível consultar a agenda.', err);
        }
      });
  }

  private pularParaEncontros(): void {
    this.agendaService.consultar({}).subscribe({
      next: (todos) => {
        if (todos.length === 0) {
          return;
        }
        const primeira = todos.map((t) => t.data).sort()[0];
        const [ano, mes, dia] = primeira.split('-').map(Number);
        this.ancora.set(new Date(ano, mes - 1, dia));
        this.carregar();
      },
      error: () => {
        // mantém o período atual se não for possível descobrir a data
      }
    });
  }

  private deslocar(direcao: 1 | -1): void {
    const ancora = new Date(this.ancora());
    const modo = this.modo();

    if (modo === 'dia') {
      ancora.setDate(ancora.getDate() + direcao);
    } else if (modo === 'semana') {
      ancora.setDate(ancora.getDate() + 7 * direcao);
    } else {
      ancora.setMonth(ancora.getMonth() + direcao);
    }

    this.ancora.set(ancora);
  }

  private celula(data: Date, noMesAtual: boolean): CelulaDia {
    const chave = this.dataISO(data);
    return {
      chave,
      dia: data.getDate(),
      noMesAtual,
      hoje: chave === this.dataISO(new Date()),
      diaSemana: data.getDay()
    };
  }

  private inicioSemana(data: Date): Date {
    const copia = new Date(data.getFullYear(), data.getMonth(), data.getDate());
    const deslocamento = (copia.getDay() + 6) % 7;
    copia.setDate(copia.getDate() - deslocamento);
    return copia;
  }

  private dataISO(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  private dataCurta(data: Date): string {
    return `${String(data.getDate()).padStart(2, '0')}/${String(data.getMonth() + 1).padStart(2, '0')}/${data.getFullYear()}`;
  }

  private dataLonga(data: Date): string {
    return data.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  private mesAno(data: Date): string {
    return data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }

  private mostrarErro(mensagem: string, err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.snackBar.open(detail ?? mensagem, 'Fechar', { duration: 6000 });
  }
}
