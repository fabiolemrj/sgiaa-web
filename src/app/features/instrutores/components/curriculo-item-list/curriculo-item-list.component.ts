import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { CurriculoItem, CurriculoTipo, CURRICULO_CONFIG } from '../../models/instrutor.models';
import { InstrutorService } from '../../services/instrutor.service';
import { CurriculoItemFormComponent } from '../curriculo-item-form/curriculo-item-form.component';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-curriculo-item-list',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './curriculo-item-list.component.html',
  styleUrl: './curriculo-item-list.component.scss'
})
export class CurriculoItemListComponent implements OnInit {
  readonly auth = inject(AuthService);
  @Input({ required: true }) instrutorId!: number;
  @Input({ required: true }) tipo!: CurriculoTipo;

  private readonly instrutorService = inject(InstrutorService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly dataSource = new MatTableDataSource<CurriculoItem>([]);
  readonly displayedColumns = ['titulo', 'instituicao', 'cargaHoraria', 'dataConclusao', 'acoes'];
  readonly loading = signal(true);

  get config() {
    return CURRICULO_CONFIG[this.tipo];
  }

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.instrutorService.listarCurriculo(this.instrutorId, this.tipo).subscribe({
      next: (itens) => {
        this.dataSource.data = itens;
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro(`Não foi possível carregar ${this.config.rotulo.toLowerCase()}.`, err);
      }
    });
  }

  novo(): void {
    this.abrirFormulario();
  }

  editar(item: CurriculoItem): void {
    this.abrirFormulario(item);
  }

  remover(item: CurriculoItem): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: `Remover ${this.config.singular.toLowerCase()}`,
        mensagem: `Deseja remover "${item.titulo}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.instrutorService.removerCurriculo(this.instrutorId, this.tipo, item.id).subscribe({
        next: () => {
          this.snackBar.open('Item removido.', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: (err) => this.mostrarErro('Não foi possível remover o item.', err)
      });
    });
  }

  private abrirFormulario(item?: CurriculoItem): void {
    const ref = this.dialog.open(CurriculoItemFormComponent, {
      width: '480px',
      data: { instrutorId: this.instrutorId, tipo: this.tipo, item }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open(item ? 'Item atualizado.' : 'Item criado.', 'Fechar', {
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
