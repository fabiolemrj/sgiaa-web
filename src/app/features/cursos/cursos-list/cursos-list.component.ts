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
import { Curso } from '../models/curso.models';
import { CursoService } from '../services/curso.service';
import { CursoFormComponent } from '../curso-form/curso-form.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-cursos-list',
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
  templateUrl: './cursos-list.component.html',
  styleUrl: './cursos-list.component.scss'
})
export class CursosListComponent implements AfterViewInit {
  readonly auth = inject(AuthService);
  private readonly cursoService = inject(CursoService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<Curso>([]);
  readonly displayedColumns = ['nome', 'descricao', 'cargaHorariaTotal', 'situacao', 'acoes'];
  readonly loading = signal(true);

  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.cursoService.listar().subscribe({
      next: (cursos) => {
        this.dataSource.data = cursos;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar os cursos.', err);
      }
    });
  }

  aplicarFiltro(valor: string): void {
    this.dataSource.filter = valor.trim().toLowerCase();
  }

  novoCurso(): void {
    this.abrirFormulario();
  }

  editar(curso: Curso): void {
    this.abrirFormulario(curso);
  }

  inativar(curso: Curso): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Inativar curso',
        mensagem: `Deseja inativar o curso "${curso.nome}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.cursoService.inativar(curso.id).subscribe({
        next: () => {
          this.snackBar.open('Curso inativado.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível inativar o curso.', err)
      });
    });
  }

  private abrirFormulario(curso?: Curso): void {
    const ref = this.dialog.open(CursoFormComponent, {
      width: '480px',
      data: { curso }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(curso ? 'Curso atualizado.' : 'Curso criado.', 'Fechar', {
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
