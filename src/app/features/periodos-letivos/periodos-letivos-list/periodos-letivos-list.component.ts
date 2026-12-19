import { AfterViewInit, Component, inject, signal, ViewChild } from '@angular/core';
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
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PeriodoLetivo } from '../models/periodo-letivo.models';
import { PeriodoLetivoService } from '../services/periodo-letivo.service';
import { PeriodoLetivoFormComponent } from '../periodo-letivo-form/periodo-letivo-form.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-periodos-letivos-list',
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
    MatTooltipModule
  ],
  templateUrl: './periodos-letivos-list.component.html',
  styleUrl: './periodos-letivos-list.component.scss'
})
export class PeriodosLetivosListComponent implements AfterViewInit {
  readonly auth = inject(AuthService);
  private readonly periodoService = inject(PeriodoLetivoService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<PeriodoLetivo>([]);
  readonly displayedColumns = ['nome', 'dataInicial', 'dataFinal', 'situacao', 'acoes'];
  readonly loading = signal(true);

  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.periodoService.listar().subscribe({
      next: (periodos) => {
        this.dataSource.data = periodos;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar os períodos letivos.', err);
      }
    });
  }

  aplicarFiltro(valor: string): void {
    this.dataSource.filter = valor.trim().toLowerCase();
  }

  novoPeriodo(): void {
    this.abrirFormulario();
  }

  editar(periodo: PeriodoLetivo): void {
    this.abrirFormulario(periodo);
  }

  inativar(periodo: PeriodoLetivo): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Inativar período letivo',
        mensagem: `Deseja inativar o período "${periodo.nome}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.periodoService.inativar(periodo.id).subscribe({
        next: () => {
          this.snackBar.open('Período letivo inativado.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível inativar o período letivo.', err)
      });
    });
  }

  private abrirFormulario(periodo?: PeriodoLetivo): void {
    const ref = this.dialog.open(PeriodoLetivoFormComponent, {
      width: '480px',
      data: { periodo }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(
          periodo ? 'Período letivo atualizado.' : 'Período letivo criado.',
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
