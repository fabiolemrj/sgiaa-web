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
import { Ambiente } from '../models/ambiente.models';
import { AmbienteService } from '../services/ambiente.service';
import { AmbienteFormComponent } from '../ambiente-form/ambiente-form.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-ambientes-list',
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
  templateUrl: './ambientes-list.component.html',
  styleUrl: './ambientes-list.component.scss'
})
export class AmbientesListComponent implements AfterViewInit {
  readonly auth = inject(AuthService);
  private readonly ambienteService = inject(AmbienteService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<Ambiente>([]);
  readonly displayedColumns = ['nome', 'descricao', 'capacidadeMaxima', 'situacao', 'acoes'];
  readonly loading = signal(true);

  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.ambienteService.listar().subscribe({
      next: (ambientes) => {
        this.dataSource.data = ambientes;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar os ambientes.', err);
      }
    });
  }

  aplicarFiltro(valor: string): void {
    this.dataSource.filter = valor.trim().toLowerCase();
  }

  novoAmbiente(): void {
    this.abrirFormulario();
  }

  editar(ambiente: Ambiente): void {
    this.abrirFormulario(ambiente);
  }

  inativar(ambiente: Ambiente): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Inativar ambiente',
        mensagem: `Deseja inativar o ambiente "${ambiente.nome}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.ambienteService.inativar(ambiente.id).subscribe({
        next: () => {
          this.snackBar.open('Ambiente inativado.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível inativar o ambiente.', err)
      });
    });
  }

  private abrirFormulario(ambiente?: Ambiente): void {
    const ref = this.dialog.open(AmbienteFormComponent, {
      width: '480px',
      data: { ambiente }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(ambiente ? 'Ambiente atualizado.' : 'Ambiente criado.', 'Fechar', {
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
