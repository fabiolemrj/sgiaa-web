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
import { FeriadoRecesso } from '../models/feriado-recesso.models';
import { FeriadoRecessoService } from '../services/feriado-recesso.service';
import { FeriadoRecessoFormComponent } from '../feriado-recesso-form/feriado-recesso-form.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-feriados-recessos-list',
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
  templateUrl: './feriados-recessos-list.component.html',
  styleUrl: './feriados-recessos-list.component.scss'
})
export class FeriadosRecessosListComponent implements AfterViewInit {
  readonly auth = inject(AuthService);
  private readonly feriadoService = inject(FeriadoRecessoService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<FeriadoRecesso>([]);
  readonly displayedColumns = ['nome', 'dataInicio', 'dataFim', 'descricao', 'acoes'];
  readonly loading = signal(true);

  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.feriadoService.listar().subscribe({
      next: (feriados) => {
        this.dataSource.data = feriados;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar feriados e recessos.', err);
      }
    });
  }

  aplicarFiltro(valor: string): void {
    this.dataSource.filter = valor.trim().toLowerCase();
  }

  novoFeriado(): void {
    this.abrirFormulario();
  }

  editar(feriado: FeriadoRecesso): void {
    this.abrirFormulario(feriado);
  }

  remover(feriado: FeriadoRecesso): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Remover feriado/recesso',
        mensagem: `Deseja remover "${feriado.nome}"? Esta ação não poderá ser desfeita.`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.feriadoService.remover(feriado.id).subscribe({
        next: () => {
          this.snackBar.open('Feriado/recesso removido.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível remover o feriado/recesso.', err)
      });
    });
  }

  private abrirFormulario(feriado?: FeriadoRecesso): void {
    const ref = this.dialog.open(FeriadoRecessoFormComponent, {
      width: '480px',
      data: { feriado }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(
          feriado ? 'Feriado/recesso atualizado.' : 'Feriado/recesso criado.',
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
