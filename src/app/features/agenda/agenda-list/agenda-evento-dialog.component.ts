import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EncontroFormComponent } from '../programacao-detalhes/encontro-form.component';
import { HistoricoDialogComponent } from '../programacao-detalhes/historico-dialog.component';
import { SituacaoDialogComponent } from '../programacao-detalhes/situacao-dialog.component';
import { AgendaItem, Encontro, formatarHora, rotuloSituacaoEncontro } from '../models/agenda.models';
import { AgendaService } from '../services/agenda.service';

export interface AgendaEventoDialogData {
  item: AgendaItem;
  encontro: Encontro;
}

@Component({
  selector: 'app-agenda-evento-dialog',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatDividerModule,
    MatIconModule,
    MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data.item.disciplinaNome || 'Encontro' }}</h2>
    <mat-dialog-content>
      <div class="detalhes">
        <p><strong>{{ data.item.data }}</strong> · {{ hora(data.item.horaInicio) }} – {{ hora(data.item.horaFim) }}</p>
        @if (data.item.cursoNome) {
          <p>Curso: {{ data.item.cursoNome }}</p>
        }
        @if (data.item.turmaCodigo) {
          <p>Turma: {{ data.item.turmaCodigo }}</p>
        }
        @if (data.item.instrutorNome) {
          <p>Instrutor: {{ data.item.instrutorNome }}</p>
        }
        @if (data.item.ambienteNome) {
          <p>Ambiente: {{ data.item.ambienteNome }}</p>
        }
        <p>
          Situação:
          <span class="badge" [class.realizada]="data.item.situacao === 2" [class.cancelada]="data.item.situacao === 3">
            {{ situacaoRotulo(data.item.situacao) }}
          </span>
        </p>
      </div>
    </mat-dialog-content>
    <mat-divider />
    <mat-dialog-actions class="acoes">
      <button mat-button (click)="abrirProgramacao()">
        <mat-icon>event_note</mat-icon>
        Programação
      </button>
      <button mat-button (click)="verHistorico()">
        <mat-icon>history</mat-icon>
        Histórico
      </button>
      @if (auth.canManageRecords()) {
        <button mat-button (click)="alterarSituacao()">
          <mat-icon>rule</mat-icon>
          Situação
        </button>
        <button mat-flat-button color="primary" (click)="remanejar()">
          <mat-icon>edit_calendar</mat-icon>
          Remanejar
        </button>
      }
    </mat-dialog-actions>
  `,
  styles: [
    `
      .detalhes p {
        margin: 0.25rem 0;
      }

      .badge {
        padding: 0.15rem 0.6rem;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .realizada {
        background: #e6f4ea;
        color: #137333;
      }

      .cancelada {
        background: #fce8e6;
        color: #b3261e;
      }

      .acoes {
        flex-wrap: wrap;
        gap: 0.25rem;
      }
    `
  ]
})
export class AgendaEventoDialogComponent {
  readonly auth = inject(AuthService);
  readonly dialogRef = inject(MatDialogRef<AgendaEventoDialogComponent>);
  readonly data = inject<AgendaEventoDialogData>(MAT_DIALOG_DATA);
  private readonly agendaService = inject(AgendaService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly hora = formatarHora;
  readonly situacaoRotulo = rotuloSituacaoEncontro;

  remanejar(): void {
    const ref = this.dialog.open(EncontroFormComponent, {
      width: '520px',
      data: { programacaoId: this.data.item.programacaoId, encontro: this.data.encontro }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.dialogRef.close(true);
      }
    });
  }

  alterarSituacao(): void {
    const ref = this.dialog.open(SituacaoDialogComponent, {
      width: '420px',
      data: { encontro: this.data.encontro }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.dialogRef.close(true);
      }
    });
  }

  verHistorico(): void {
    this.agendaService.obterHistorico(this.data.encontro.id).subscribe({
      next: (historico) =>
        this.dialog.open(HistoricoDialogComponent, { width: '560px', data: historico }),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.snackBar.open(detail ?? 'Não foi possível carregar o histórico.', 'Fechar', {
          duration: 6000
        });
      }
    });
  }

  abrirProgramacao(): void {
    this.dialogRef.close(false);
    this.router.navigate(['/programacoes', this.data.item.programacaoId]);
  }
}
