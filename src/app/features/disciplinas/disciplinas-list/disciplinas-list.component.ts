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
import { Modulo } from '../../modulos/models/modulo.models';
import { ModuloService } from '../../modulos/services/modulo.service';
import { Disciplina } from '../models/disciplina.models';
import { DisciplinaService } from '../services/disciplina.service';
import { DisciplinaFormComponent } from '../disciplina-form/disciplina-form.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-disciplinas-list',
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
  templateUrl: './disciplinas-list.component.html',
  styleUrl: './disciplinas-list.component.scss'
})
export class DisciplinasListComponent implements AfterViewInit {
  readonly auth = inject(AuthService);
  private readonly disciplinaService = inject(DisciplinaService);
  private readonly moduloService = inject(ModuloService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<Disciplina>([]);
  readonly displayedColumns = [
    'nome',
    'modulo',
    'cargaHoraria',
    'duracaoPadraoMinutos',
    'situacao',
    'acoes'
  ];
  readonly loading = signal(true);

  private modulos: Modulo[] = [];

  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    forkJoin([this.moduloService.listar(), this.disciplinaService.listar()]).subscribe({
      next: ([modulos, disciplinas]) => {
        this.modulos = modulos;
        this.dataSource.data = disciplinas;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar as disciplinas.', err);
      }
    });
  }

  nomeModulo(moduloId: number): string {
    return this.modulos.find((m) => m.id === moduloId)?.nome ?? `Módulo #${moduloId}`;
  }

  aplicarFiltro(valor: string): void {
    this.dataSource.filter = valor.trim().toLowerCase();
  }

  novaDisciplina(): void {
    this.abrirFormulario();
  }

  editar(disciplina: Disciplina): void {
    this.abrirFormulario(disciplina);
  }

  inativar(disciplina: Disciplina): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Inativar disciplina',
        mensagem: `Deseja inativar a disciplina "${disciplina.nome}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.disciplinaService.inativar(disciplina.id).subscribe({
        next: () => {
          this.snackBar.open('Disciplina inativada.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível inativar a disciplina.', err)
      });
    });
  }

  private abrirFormulario(disciplina?: Disciplina): void {
    const ref = this.dialog.open(DisciplinaFormComponent, {
      width: '480px',
      data: { disciplina }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(
          disciplina ? 'Disciplina atualizada.' : 'Disciplina criada.',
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
