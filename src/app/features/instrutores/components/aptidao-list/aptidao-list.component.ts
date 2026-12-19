import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { DisciplinaService } from '../../../disciplinas/services/disciplina.service';
import { Aptidao, rotuloStatusAptidao } from '../../models/instrutor.models';
import { InstrutorService } from '../../services/instrutor.service';
import { AptidaoAvaliarComponent } from '../aptidao-avaliar/aptidao-avaliar.component';
import { AptidaoFormComponent } from '../aptidao-form/aptidao-form.component';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-aptidao-list',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './aptidao-list.component.html',
  styleUrl: './aptidao-list.component.scss'
})
export class AptidaoListComponent implements OnInit {
  readonly auth = inject(AuthService);
  @Input({ required: true }) instrutorId!: number;

  private readonly instrutorService = inject(InstrutorService);
  private readonly disciplinaService = inject(DisciplinaService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<Aptidao>([]);
  readonly displayedColumns = ['disciplina', 'status', 'acoes'];
  readonly loading = signal(true);

  private disciplinas = new Map<number, string>();

  readonly statusRotulo = rotuloStatusAptidao;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    forkJoin({
      aptidoes: this.instrutorService.listarAptidoes(this.instrutorId),
      disciplinas: this.disciplinaService.listar()
    }).subscribe({
      next: ({ aptidoes, disciplinas }) => {
        this.disciplinas = new Map(disciplinas.map((d) => [d.id, d.nome]));
        this.dataSource.data = aptidoes;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar as aptidões.', err);
      }
    });
  }

  nomeDisciplina(id: number): string {
    return this.disciplinas.get(id) ?? `Disciplina #${id}`;
  }

  novo(): void {
    this.abrirFormulario();
  }

  avaliar(item: Aptidao): void {
    const ref = this.dialog.open(AptidaoAvaliarComponent, {
      width: '420px',
      data: { aptidao: item }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open('Aptidão avaliada.', 'Fechar', { duration: 3000 });
        this.carregar();
      }
    });
  }

  remover(item: Aptidao): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Remover aptidão',
        mensagem: `Deseja remover a aptidão em "${this.nomeDisciplina(item.disciplinaId)}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.instrutorService.removerAptidao(this.instrutorId, item.id).subscribe({
        next: () => {
          this.snackBar.open('Aptidão removida.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível remover a aptidão.', err)
      });
    });
  }

  private abrirFormulario(): void {
    const ref = this.dialog.open(AptidaoFormComponent, {
      width: '480px',
      data: {
        instrutorId: this.instrutorId,
        ocupados: this.dataSource.data.map((a) => a.disciplinaId)
      }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open('Aptidão criada.', 'Fechar', { duration: 3000 });
        this.carregar();
      }
    });
  }

  private mostrarErro(mensagem: string, err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.snackBar.open(detail ?? mensagem, 'Fechar', { duration: 6000 });
  }
}
