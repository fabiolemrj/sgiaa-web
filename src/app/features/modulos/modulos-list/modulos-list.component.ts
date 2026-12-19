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
import { forkJoin } from 'rxjs';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { Curso } from '../../cursos/models/curso.models';
import { CursoService } from '../../cursos/services/curso.service';
import { Modulo } from '../models/modulo.models';
import { ModuloService } from '../services/modulo.service';
import { ModuloFormComponent } from '../modulo-form/modulo-form.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-modulos-list',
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
  templateUrl: './modulos-list.component.html',
  styleUrl: './modulos-list.component.scss'
})
export class ModulosListComponent implements AfterViewInit {
  readonly auth = inject(AuthService);
  private readonly moduloService = inject(ModuloService);
  private readonly cursoService = inject(CursoService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<Modulo>([]);
  readonly displayedColumns = ['ordem', 'nome', 'curso', 'descricao', 'situacao', 'acoes'];
  readonly loading = signal(true);

  private cursos: Curso[] = [];

  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    forkJoin([this.cursoService.listar(), this.moduloService.listar()]).subscribe({
      next: ([cursos, modulos]) => {
        this.cursos = cursos;
        this.dataSource.data = modulos;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar os módulos.', err);
      }
    });
  }

  nomeCurso(cursoId: number): string {
    return this.cursos.find((c) => c.id === cursoId)?.nome ?? `Curso #${cursoId}`;
  }

  aplicarFiltro(valor: string): void {
    this.dataSource.filter = valor.trim().toLowerCase();
  }

  novoModulo(): void {
    this.abrirFormulario();
  }

  editar(modulo: Modulo): void {
    this.abrirFormulario(modulo);
  }

  inativar(modulo: Modulo): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Inativar módulo',
        mensagem: `Deseja inativar o módulo "${modulo.nome}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.moduloService.inativar(modulo.id).subscribe({
        next: () => {
          this.snackBar.open('Módulo inativado.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível inativar o módulo.', err)
      });
    });
  }

  private abrirFormulario(modulo?: Modulo): void {
    const ref = this.dialog.open(ModuloFormComponent, {
      width: '480px',
      data: { modulo }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(modulo ? 'Módulo atualizado.' : 'Módulo criado.', 'Fechar', {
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
