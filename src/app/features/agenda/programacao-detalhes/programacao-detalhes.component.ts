import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { AmbienteService } from '../../ambientes/services/ambiente.service';
import { DisciplinaService } from '../../disciplinas/services/disciplina.service';
import { InstrutorService } from '../../instrutores/services/instrutor.service';
import { TurmaService } from '../../turmas/services/turma.service';
import { Encontro, formatarHora, Programacao, rotuloSituacaoEncontro } from '../models/agenda.models';
import { AgendaService } from '../services/agenda.service';
import { PreviaGeracaoDialogComponent } from '../programacoes/previa-geracao-dialog.component';
import { PreviaRecalculoDialogComponent } from '../programacoes/previa-recalculo-dialog.component';
import { EncontroFormComponent, EncontroFormData } from './encontro-form.component';
import { HistoricoDialogComponent } from './historico-dialog.component';
import { ReorganizacaoDialogComponent } from './reorganizacao-dialog.component';
import { SituacaoDialogComponent } from './situacao-dialog.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-programacao-detalhes',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule,
    RouterLink
  ],
  templateUrl: './programacao-detalhes.component.html',
  styleUrl: './programacao-detalhes.component.scss'
})
export class ProgramacaoDetalhesComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly agendaService = inject(AgendaService);
  private readonly disciplinaService = inject(DisciplinaService);
  private readonly turmaService = inject(TurmaService);
  private readonly instrutorService = inject(InstrutorService);
  private readonly ambienteService = inject(AmbienteService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly programacaoId = Number(this.route.snapshot.paramMap.get('id'));
  readonly programacao = signal<Programacao | null>(null);
  readonly dataSource = new MatTableDataSource<Encontro>([]);
  readonly displayedColumns = [
    'data',
    'horario',
    'duracao',
    'instrutor',
    'ambiente',
    'situacao',
    'acoes'
  ];
  readonly loading = signal(true);

  private disciplinas = new Map<number, string>();
  private turmas = new Map<number, string>();
  private instrutores = new Map<number, string>();
  private ambientes = new Map<number, string>();

  readonly situacaoRotulo = rotuloSituacaoEncontro;
  readonly hora = formatarHora;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    forkJoin({
      programacao: this.agendaService.obterProgramacao(this.programacaoId),
      encontros: this.agendaService.listarEncontros(this.programacaoId),
      disciplinas: this.disciplinaService.listar(),
      turmas: this.turmaService.listar(),
      instrutores: this.instrutorService.listar(),
      ambientes: this.ambienteService.listar()
    }).subscribe({
      next: ({ programacao, encontros, disciplinas, turmas, instrutores, ambientes }) => {
        this.disciplinas = new Map(disciplinas.map((d) => [d.id, d.nome]));
        this.turmas = new Map(turmas.map((t) => [t.id, t.codigo]));
        this.instrutores = new Map(instrutores.map((i) => [i.id, i.nomeCompleto]));
        this.ambientes = new Map(ambientes.map((a) => [a.id, a.nome]));
        this.programacao.set(programacao);
        this.dataSource.data = encontros;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar a programação.', err);
      }
    });
  }

  nomeDisciplina(id: number): string {
    return this.disciplinas.get(id) ?? `#${id}`;
  }

  codigoTurma(id: number): string {
    return this.turmas.get(id) ?? `#${id}`;
  }

  nomeInstrutor(id: number | null): string {
    return id != null ? (this.instrutores.get(id) ?? `#${id}`) : '—';
  }

  nomeAmbiente(id: number | null): string {
    return id != null ? (this.ambientes.get(id) ?? `#${id}`) : '—';
  }

  gerarPrevia(): void {
    this.agendaService.gerarPrevia(this.programacaoId).subscribe({
      next: (previa) =>
        this.dialog.open(PreviaGeracaoDialogComponent, { width: '560px', data: previa }),
      error: (err) => this.mostrarErro('Não foi possível gerar a prévia.', err)
    });
  }

  confirmarGeracao(): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Confirmar geração',
        mensagem: 'Gerar e persistir os encontros desta programação?'
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.agendaService.confirmarGeracao(this.programacaoId).subscribe({
        next: (resultado) => {
          this.snackBar.open(`${resultado.encontrosGerados} encontro(s) gerado(s).`, 'Fechar', {
            duration: 4000
          });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível confirmar a geração.', err)
      });
    });
  }

  recalcular(): void {
    this.agendaService.recalcularPrevia(this.programacaoId).subscribe({
      next: (previa) =>
        this.dialog.open(PreviaRecalculoDialogComponent, { width: '560px', data: previa }),
      error: (err) => this.mostrarErro('Não foi possível recalcular.', err)
    });
  }

  reorganizar(): void {
    const ref = this.dialog.open(ReorganizacaoDialogComponent, {
      width: '560px',
      data: { programacaoId: this.programacaoId }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (confirmado) {
        this.snackBar.open('Reorganização confirmada.', 'Fechar', { duration: 4000 });
        this.carregar();
      }
    });
  }

  novoEncontro(): void {
    const programacao = this.programacao();
    if (!programacao) {
      return;
    }

    this.abrirEncontroForm({
      programacaoId: this.programacaoId,
      disciplinaId: programacao.disciplinaId,
      instrutorPadrao: programacao.instrutorId,
      ambientePadrao: programacao.ambienteId
    });
  }

  remanejar(encontro: Encontro): void {
    const programacao = this.programacao();
    if (!programacao) {
      return;
    }

    this.abrirEncontroForm({
      programacaoId: this.programacaoId,
      disciplinaId: programacao.disciplinaId,
      encontro
    });
  }

  alterarSituacao(encontro: Encontro): void {
    const ref = this.dialog.open(SituacaoDialogComponent, {
      width: '420px',
      data: { encontro }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open('Situação atualizada.', 'Fechar', { duration: 3000 });
        this.carregar();
      }
    });
  }

  verHistorico(encontro: Encontro): void {
    this.agendaService.obterHistorico(encontro.id).subscribe({
      next: (historico) =>
        this.dialog.open(HistoricoDialogComponent, { width: '560px', data: historico }),
      error: (err) => this.mostrarErro('Não foi possível carregar o histórico.', err)
    });
  }

  private abrirEncontroForm(data: EncontroFormData): void {
    const ref = this.dialog.open(EncontroFormComponent, {
      width: '520px',
      data
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(
          data.encontro ? 'Encontro remanejado.' : 'Encontro criado.',
          'Fechar',
          { duration: 3000 }
        );
        this.carregar();
      }
    });
  }

  private mostrarErro(mensagem: string, err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.snackBar.open(detail ?? mensagem, 'Fechar', { duration: 6000 });
  }
}
