import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import {
  classeTipoOcorrencia,
  formatarDataOcorrencia,
  rotuloTipoOcorrencia,
  TurmaOcorrencia
} from '../models/turma-ocorrencia.models';
import { Turma } from '../models/turma.models';
import { TurmaOcorrenciaService } from '../services/turma-ocorrencia.service';
import { TurmaOcorrenciaFormComponent } from '../turma-ocorrencia-form/turma-ocorrencia-form.component';

@Component({
  selector: 'app-turma-ocorrencia-list',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './turma-ocorrencia-list.component.html',
  styleUrl: './turma-ocorrencia-list.component.scss'
})
export class TurmaOcorrenciaListComponent implements OnInit {
  readonly auth = inject(AuthService);
  @Input({ required: true }) turma!: Turma;

  private readonly ocorrenciaService = inject(TurmaOcorrenciaService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<TurmaOcorrencia>([]);
  readonly displayedColumns = ['data', 'tipo', 'descricao', 'instrutor', 'pontuacao', 'acoes'];
  readonly loading = signal(true);

  readonly dataFormatada = formatarDataOcorrencia;
  readonly tipoRotulo = rotuloTipoOcorrencia;
  readonly tipoClasse = classeTipoOcorrencia;

  ngOnInit(): void {
    this.carregar();
  }

  podeEscrever(): boolean {
    return this.auth.canManageRecords() && this.turma.situacao !== 3;
  }

  carregar(): void {
    this.loading.set(true);
    this.ocorrenciaService.listar(this.turma.id).subscribe({
      next: (ocorrencias) => {
        this.dataSource.data = ocorrencias;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar as ocorrências.', err);
      }
    });
  }

  nova(): void {
    this.abrirFormulario();
  }

  editar(item: TurmaOcorrencia): void {
    this.abrirFormulario(item);
  }

  remover(item: TurmaOcorrencia): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Remover ocorrência',
        mensagem: `Deseja remover a ocorrência "${rotuloTipoOcorrencia(item.tipo)}" de ${formatarDataOcorrencia(item.dataOcorrencia)}?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.ocorrenciaService.remover(this.turma.id, item.id).subscribe({
        next: () => {
          this.snackBar.open('Ocorrência removida.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível remover a ocorrência.', err)
      });
    });
  }

  private abrirFormulario(item?: TurmaOcorrencia): void {
    const ref = this.dialog.open(TurmaOcorrenciaFormComponent, {
      width: '560px',
      data: {
        turmaId: this.turma.id,
        dataInicio: this.turma.dataInicio,
        dataFim: this.turma.dataFim,
        ocorrencia: item
      }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(item ? 'Ocorrência atualizada.' : 'Ocorrência criada.', 'Fechar', {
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
