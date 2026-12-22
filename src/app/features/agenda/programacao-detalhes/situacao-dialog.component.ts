import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Encontro, SITUACAO_ENCONTRO, SituacaoEncontro } from '../models/agenda.models';
import { AgendaService } from '../services/agenda.service';

export interface SituacaoDialogData {
  encontro: Encontro;
}

@Component({
  selector: 'app-situacao-dialog',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatRadioModule,
    MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>Alterar situação</h2>
    <mat-dialog-content>
      <mat-radio-group [formControl]="situacao" class="status-group">
        @for (opcao of situacoes; track opcao.valor) {
          <mat-radio-button [value]="opcao.valor">{{ opcao.rotulo }}</mat-radio-button>
        }
      </mat-radio-group>
      @if (situacao.value === 3) {
        <p class="aviso">
          Ao cancelar, o sistema reorganiza automaticamente a programação e as disciplinas
          subsequentes da turma. Cancelar o último encontro reduz o período ocupado e antecipa
          as disciplinas seguintes.
        </p>
      }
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

      .aviso {
        color: #b06000;
        font-size: 0.875rem;
        margin: 0;
      }

      button[mat-flat-button] {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
      }
    `
  ]
})
export class SituacaoDialogComponent {
  readonly dialogRef = inject(MatDialogRef<SituacaoDialogComponent>);
  private readonly data = inject<SituacaoDialogData>(MAT_DIALOG_DATA);
  private readonly agendaService = inject(AgendaService);
  private readonly snackBar = inject(MatSnackBar);

  readonly situacoes = SITUACAO_ENCONTRO;
  readonly loading = signal(false);

  readonly situacao = new FormControl<SituacaoEncontro>(this.data.encontro.situacao, {
    nonNullable: true
  });

  salvar(): void {
    this.loading.set(true);
    this.agendaService
      .alterarSituacao(this.data.encontro.id, this.situacao.value)
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: (err: unknown) => {
          const detail = (err as { error?: { detail?: string } })?.error?.detail;
          this.snackBar.open(detail ?? 'Não foi possível alterar a situação.', 'Fechar', {
            duration: 6000
          });
          this.loading.set(false);
        }
      });
  }
}
