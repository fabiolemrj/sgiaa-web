import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Aptidao, StatusAptidao } from '../../models/instrutor.models';
import { InstrutorService } from '../../services/instrutor.service';

export interface AptidaoAvaliarData {
  aptidao: Aptidao;
}

@Component({
  selector: 'app-aptidao-avaliar',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatRadioModule,
    MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>Avaliar aptidão</h2>
    <mat-dialog-content>
      <mat-radio-group [formControl]="status" class="status-group">
        <mat-radio-button [value]="1">Pendente</mat-radio-button>
        <mat-radio-button [value]="2">Apto</mat-radio-button>
        <mat-radio-button [value]="3">Não apto</mat-radio-button>
      </mat-radio-group>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [disabled]="loading()" (click)="dialogRef.close(false)">Cancelar</button>
      <button mat-flat-button color="primary" [disabled]="loading()" (click)="salvar()">
        @if (loading()) {
          <mat-spinner diameter="20" />
        } @else {
          <span>Salvar</span>
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .status-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        padding: 0.5rem 0;
      }

      button[mat-flat-button] {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
      }
    `
  ]
})
export class AptidaoAvaliarComponent {
  readonly dialogRef = inject(MatDialogRef<AptidaoAvaliarComponent>);
  private readonly data = inject<AptidaoAvaliarData>(MAT_DIALOG_DATA);
  private readonly instrutorService = inject(InstrutorService);
  private readonly snackBar = inject(MatSnackBar);

  readonly status = new FormControl<StatusAptidao>(this.data.aptidao.status, {
    nonNullable: true
  });
  readonly loading = signal(false);

  salvar(): void {
    this.loading.set(true);
    this.instrutorService
      .avaliarAptidao(this.data.aptidao.instrutorId, this.data.aptidao.id, {
        status: this.status.value
      })
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: (err: unknown) => {
          const detail = (err as { error?: { detail?: string } })?.error?.detail;
          this.snackBar.open(detail ?? 'Não foi possível avaliar a aptidão.', 'Fechar', {
            duration: 6000
          });
          this.loading.set(false);
        }
      });
  }
}
