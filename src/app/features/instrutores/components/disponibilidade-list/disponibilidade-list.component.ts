import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import {
  Disponibilidade,
  formatarHora,
  rotuloDiaSemana,
  rotuloPeriodoDia
} from '../../models/instrutor.models';
import { InstrutorService } from '../../services/instrutor.service';
import { DisponibilidadeFormComponent } from '../disponibilidade-form/disponibilidade-form.component';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-disponibilidade-list',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './disponibilidade-list.component.html',
  styleUrl: './disponibilidade-list.component.scss'
})
export class DisponibilidadeListComponent implements OnInit {
  readonly auth = inject(AuthService);
  @Input({ required: true }) instrutorId!: number;

  private readonly instrutorService = inject(InstrutorService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<Disponibilidade>([]);
  readonly displayedColumns = ['diaSemana', 'periodoDia', 'horaInicio', 'horaFim', 'acoes'];
  readonly loading = signal(true);

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.instrutorService.listarDisponibilidades(this.instrutorId).subscribe({
      next: (disponibilidades) => {
        this.dataSource.data = disponibilidades;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar a disponibilidade.', err);
      }
    });
  }

  novo(): void {
    this.abrirFormulario();
  }

  editar(item: Disponibilidade): void {
    this.abrirFormulario(item);
  }

  remover(item: Disponibilidade): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Remover disponibilidade',
        mensagem: `Deseja remover a disponibilidade de ${rotuloDiaSemana(item.diaSemana)}?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.instrutorService.removerDisponibilidade(this.instrutorId, item.id).subscribe({
        next: () => {
          this.snackBar.open('Disponibilidade removida.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível remover a disponibilidade.', err)
      });
    });
  }

  diaSemanaRotulo = rotuloDiaSemana;
  periodoDiaRotulo = rotuloPeriodoDia;
  horaFormatada = formatarHora;

  private abrirFormulario(item?: Disponibilidade): void {
    const ref = this.dialog.open(DisponibilidadeFormComponent, {
      width: '480px',
      data: { instrutorId: this.instrutorId, item }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(item ? 'Disponibilidade atualizada.' : 'Disponibilidade criada.', 'Fechar', {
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
