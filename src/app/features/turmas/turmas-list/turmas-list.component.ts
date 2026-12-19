import { AfterViewInit, Component, inject, signal, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { Curso } from '../../cursos/models/curso.models';
import { CursoService } from '../../cursos/services/curso.service';
import { PeriodoLetivo } from '../../periodos-letivos/models/periodo-letivo.models';
import { PeriodoLetivoService } from '../../periodos-letivos/services/periodo-letivo.service';
import { Turma } from '../models/turma.models';
import { TurmaService } from '../services/turma.service';
import { TurmaFormComponent } from '../turma-form/turma-form.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-turmas-list',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    RouterLink
  ],
  templateUrl: './turmas-list.component.html',
  styleUrl: './turmas-list.component.scss'
})
export class TurmasListComponent implements AfterViewInit {
  readonly auth = inject(AuthService);
  private readonly turmaService = inject(TurmaService);
  private readonly cursoService = inject(CursoService);
  private readonly periodoService = inject(PeriodoLetivoService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<Turma>([]);
  readonly displayedColumns = [
    'codigo',
    'curso',
    'periodoLetivo',
    'dataInicio',
    'dataFim',
    'quantidadeAlunos',
    'situacao',
    'acoes'
  ];
  readonly loading = signal(true);

  private cursos: Curso[] = [];
  private periodos: PeriodoLetivo[] = [];

  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    forkJoin([
      this.cursoService.listar(),
      this.periodoService.listar(),
      this.turmaService.listar()
    ]).subscribe({
      next: ([cursos, periodos, turmas]) => {
        this.cursos = cursos;
        this.periodos = periodos;
        this.dataSource.data = turmas;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar as turmas.', err);
      }
    });
  }

  nomeCurso(cursoId: number): string {
    return this.cursos.find((c) => c.id === cursoId)?.nome ?? `Curso #${cursoId}`;
  }

  nomePeriodo(periodoId: number | null): string {
    if (periodoId == null) {
      return '—';
    }
    return this.periodos.find((p) => p.id === periodoId)?.nome ?? `Período #${periodoId}`;
  }

  rotuloSituacao(situacao: number): { texto: string; classe: string } {
    switch (situacao) {
      case 2:
        return { texto: 'Concluída', classe: 'concluida' };
      case 3:
        return { texto: 'Cancelada', classe: 'cancelada' };
      default:
        return { texto: 'Ativa', classe: 'ativa' };
    }
  }

  aplicarFiltro(valor: string): void {
    this.dataSource.filter = valor.trim().toLowerCase();
  }

  novaTurma(): void {
    this.abrirFormulario();
  }

  editar(turma: Turma): void {
    this.abrirFormulario(turma);
  }

  cancelar(turma: Turma): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Cancelar turma',
        mensagem: `Deseja cancelar a turma "${turma.codigo}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.turmaService.cancelar(turma.id).subscribe({
        next: () => {
          this.snackBar.open('Turma cancelada.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível cancelar a turma.', err)
      });
    });
  }

  private abrirFormulario(turma?: Turma): void {
    const ref = this.dialog.open(TurmaFormComponent, {
      width: '520px',
      data: { turma }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(turma ? 'Turma atualizada.' : 'Turma criada.', 'Fechar', {
          duration: 3000
        });
        this.carregar();
      }
    });
  }

  private mostrarErro(mensagem: string, err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.snackBar.open(detail ?? mensagem, 'Fechar', { duration: 6000 });
  }
}
