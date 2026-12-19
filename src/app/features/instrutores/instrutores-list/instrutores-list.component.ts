import { AfterViewInit, Component, inject, signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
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
import { Instrutor } from '../models/instrutor.models';
import { InstrutorService } from '../services/instrutor.service';
import { InstrutorFormComponent } from '../instrutor-form/instrutor-form.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-instrutores-list',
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
  templateUrl: './instrutores-list.component.html',
  styleUrl: './instrutores-list.component.scss'
})
export class InstrutoresListComponent implements AfterViewInit {
  readonly auth = inject(AuthService);
  private readonly instrutorService = inject(InstrutorService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly dataSource = new MatTableDataSource<Instrutor>([]);
  readonly displayedColumns = [
    'nomeCompleto',
    'email',
    'telefonePessoal',
    'escolaridade',
    'situacao',
    'acoes'
  ];
  readonly loading = signal(true);

  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.filterPredicate = (instrutor, filtro) =>
      this.buscaDoInstrutor(instrutor).includes(filtro);
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.instrutorService.listar().subscribe({
      next: (instrutores) => {
        this.dataSource.data = instrutores;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar os instrutores.', err);
      }
    });
  }

  aplicarFiltro(valor: string): void {
    this.dataSource.filter = valor.trim().toLowerCase();
  }

  novoInstrutor(): void {
    this.abrirFormulario();
  }

  editar(instrutor: Instrutor): void {
    this.abrirFormulario(instrutor);
  }

  verDetalhes(instrutor: Instrutor): void {
    this.router.navigate(['/instrutores', instrutor.id]);
  }

  inativar(instrutor: Instrutor): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Inativar instrutor',
        mensagem: `Deseja inativar o instrutor "${instrutor.nomeCompleto}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.instrutorService.inativar(instrutor.id).subscribe({
        next: () => {
          this.snackBar.open('Instrutor inativado.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível inativar o instrutor.', err)
      });
    });
  }

  ativar(instrutor: Instrutor): void {
    this.instrutorService.ativar(instrutor.id).subscribe({
      next: () => {
        this.snackBar.open('Instrutor ativado.', 'Fechar', { duration: 3000 });
        this.carregar();
      },
      error: (err) => this.mostrarErro('Não foi possível ativar o instrutor.', err)
    });
  }

  private buscaDoInstrutor(instrutor: Instrutor): string {
    return [instrutor.nomeCompleto, instrutor.emailCorporativo, instrutor.emailPessoal]
      .filter((v): v is string => !!v)
      .join(' ')
      .toLowerCase();
  }

  private abrirFormulario(instrutor?: Instrutor): void {
    const ref = this.dialog.open(InstrutorFormComponent, {
      width: '560px',
      data: { instrutor }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(instrutor ? 'Instrutor atualizado.' : 'Instrutor criado.', 'Fechar', {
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
