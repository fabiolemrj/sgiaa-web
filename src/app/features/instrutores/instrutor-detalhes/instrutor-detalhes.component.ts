import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { AptidaoListComponent } from '../components/aptidao-list/aptidao-list.component';
import { CurriculoItemListComponent } from '../components/curriculo-item-list/curriculo-item-list.component';
import { DisponibilidadeListComponent } from '../components/disponibilidade-list/disponibilidade-list.component';
import { Instrutor } from '../models/instrutor.models';
import { InstrutorService } from '../services/instrutor.service';
import { InstrutorFormComponent } from '../instrutor-form/instrutor-form.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-instrutor-detalhes',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTabsModule,
    RouterLink,
    AptidaoListComponent,
    CurriculoItemListComponent,
    DisponibilidadeListComponent
  ],
  templateUrl: './instrutor-detalhes.component.html',
  styleUrl: './instrutor-detalhes.component.scss'
})
export class InstrutorDetalhesComponent {
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly instrutorService = inject(InstrutorService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly instrutorId = Number(this.route.snapshot.paramMap.get('id'));
  readonly instrutor = signal<Instrutor | null>(null);
  readonly loading = signal(true);

  constructor() {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.instrutorService.obterPorId(this.instrutorId).subscribe({
      next: (instrutor) => {
        this.instrutor.set(instrutor);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.snackBar.open(detail ?? 'Não foi possível carregar o instrutor.', 'Fechar', {
          duration: 6000
        });
      }
    });
  }

  editar(): void {
    const instrutor = this.instrutor();
    if (!instrutor) {
      return;
    }

    const ref = this.dialog.open(InstrutorFormComponent, {
      width: '560px',
      data: { instrutor }
    });

    ref.afterClosed().subscribe((salvo) => {
      if (salvo) {
        this.snackBar.open('Instrutor atualizado.', 'Fechar', { duration: 3000 });
        this.carregar();
      }
    });
  }
}
