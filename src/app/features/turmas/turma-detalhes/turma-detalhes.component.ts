import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { CursoService } from '../../cursos/services/curso.service';
import { PeriodoLetivoService } from '../../periodos-letivos/services/periodo-letivo.service';
import { formatarDataOcorrencia } from '../models/turma-ocorrencia.models';
import { Turma } from '../models/turma.models';
import { TurmaService } from '../services/turma.service';
import { TurmaFormComponent } from '../turma-form/turma-form.component';
import { TurmaOcorrenciaListComponent } from '../turma-ocorrencia-list/turma-ocorrencia-list.component';

@Component({
  selector: 'app-turma-detalhes',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    RouterLink,
    TurmaOcorrenciaListComponent
  ],
  templateUrl: './turma-detalhes.component.html',
  styleUrl: './turma-detalhes.component.scss'
})
export class TurmaDetalhesComponent {
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly turmaService = inject(TurmaService);
  private readonly cursoService = inject(CursoService);
  private readonly periodoService = inject(PeriodoLetivoService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly turmaId = Number(this.route.snapshot.paramMap.get('id'));
  readonly turma = signal<Turma | null>(null);
  readonly loading = signal(true);

  private cursos = new Map<number, string>();
  private periodos = new Map<number, string>();

  readonly formatarData = formatarDataOcorrencia;

  constructor() {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    forkJoin({
      turma: this.turmaService.obterPorId(this.turmaId),
      cursos: this.cursoService.listar(),
      periodos: this.periodoService.listar()
    }).subscribe({
      next: ({ turma, cursos, periodos }) => {
        this.cursos = new Map(cursos.map((c) => [c.id, c.nome]));
        this.periodos = new Map(periodos.map((p) => [p.id, p.nome]));
        this.turma.set(turma);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar a turma.', err);
      }
    });
  }

  nomeCurso(cursoId: number): string {
    return this.cursos.get(cursoId) ?? `Curso #${cursoId}`;
  }

  nomePeriodo(periodoId: number | null): string {
    if (periodoId == null) {
      return 'Sem período letivo';
    }
    return this.periodos.get(periodoId) ?? `Período #${periodoId}`;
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

  editar(): void {
    const turma = this.turma();
    if (!turma) {
      return;
    }

    const ref = this.dialog.open(TurmaFormComponent, {
      width: '520px',
      data: { turma }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open('Turma atualizada.', 'Fechar', { duration: 3000 });
        this.carregar();
      }
    });
  }

  private mostrarErro(mensagem: string, err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.snackBar.open(detail ?? mensagem, 'Fechar', { duration: 6000 });
  }
}
