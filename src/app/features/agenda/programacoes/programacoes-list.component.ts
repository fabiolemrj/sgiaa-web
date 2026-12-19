import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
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
import { Programacao, rotulosDias } from '../models/agenda.models';
import { AgendaService } from '../services/agenda.service';
import { ProgramacaoFormComponent } from './programacao-form.component';
import { PreviaGeracaoDialogComponent } from './previa-geracao-dialog.component';
import { PreviaRecalculoDialogComponent } from './previa-recalculo-dialog.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-programacoes-list',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './programacoes-list.component.html',
  styleUrl: './programacoes-list.component.scss'
})
export class ProgramacoesListComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly agendaService = inject(AgendaService);
  private readonly disciplinaService = inject(DisciplinaService);
  private readonly turmaService = inject(TurmaService);
  private readonly instrutorService = inject(InstrutorService);
  private readonly ambienteService = inject(AmbienteService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly dataSource = new MatTableDataSource<Programacao>([]);
  readonly displayedColumns = ['disciplina', 'turma', 'instrutor', 'periodo', 'dias', 'horario', 'acoes'];
  readonly loading = signal(true);

  private disciplinas = new Map<number, string>();
  private turmas = new Map<number, string>();
  private instrutores = new Map<number, string>();
  private ambientes = new Map<number, string>();

  readonly diasRotulo = rotulosDias;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    forkJoin({
      programacoes: this.agendaService.listarProgramacoes(),
      disciplinas: this.disciplinaService.listar(),
      turmas: this.turmaService.listar(),
      instrutores: this.instrutorService.listar(),
      ambientes: this.ambienteService.listar()
    }).subscribe({
      next: ({ programacoes, disciplinas, turmas, instrutores, ambientes }) => {
        this.disciplinas = new Map(disciplinas.map((d) => [d.id, d.nome]));
        this.turmas = new Map(turmas.map((t) => [t.id, t.codigo]));
        this.instrutores = new Map(instrutores.map((i) => [i.id, i.nomeCompleto]));
        this.ambientes = new Map(ambientes.map((a) => [a.id, a.nome]));
        this.dataSource.data = programacoes;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar as programações.', err);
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

  novo(): void {
    this.abrirFormulario();
  }

  editar(programacao: Programacao): void {
    this.abrirFormulario(programacao);
  }

  verDetalhes(programacao: Programacao): void {
    this.router.navigate(['/programacoes', programacao.id]);
  }

  remover(programacao: Programacao): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Remover programação',
        mensagem: `Deseja remover a programação de "${this.nomeDisciplina(programacao.disciplinaId)}" (${this.codigoTurma(programacao.turmaId)})?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.agendaService.removerProgramacao(programacao.id).subscribe({
        next: () => {
          this.snackBar.open('Programação removida.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível remover a programação.', err)
      });
    });
  }

  gerarPrevia(programacao: Programacao): void {
    this.agendaService.gerarPrevia(programacao.id).subscribe({
      next: (previa) =>
        this.dialog.open(PreviaGeracaoDialogComponent, { width: '560px', data: previa }),
      error: (err) => this.mostrarErro('Não foi possível gerar a prévia.', err)
    });
  }

  confirmarGeracao(programacao: Programacao): void {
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

      this.agendaService.confirmarGeracao(programacao.id).subscribe({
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

  recalcular(programacao: Programacao): void {
    this.agendaService.recalcularPrevia(programacao.id).subscribe({
      next: (previa) =>
        this.dialog.open(PreviaRecalculoDialogComponent, { width: '560px', data: previa }),
      error: (err) => this.mostrarErro('Não foi possível recalcular a prévia.', err)
    });
  }

  private abrirFormulario(programacao?: Programacao): void {
    const ref = this.dialog.open(ProgramacaoFormComponent, {
      width: '640px',
      data: { programacao }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(
          programacao ? 'Programação atualizada.' : 'Programação criada.',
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
