import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PreviaReorganizacao } from '../models/agenda.models';
import { AgendaService } from '../services/agenda.service';

export interface ReorganizacaoDialogData {
  programacaoId: number;
}

@Component({
  selector: 'app-reorganizacao-dialog',
  imports: [MatButtonModule, MatDialogModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <h2 mat-dialog-title>Reorganizar período</h2>
    <mat-dialog-content>
      @if (carregando()) {
        <div class="center">
          <mat-spinner diameter="24" />
        </div>
      } @else if (previa(); as previa) {
        @if (previa.completa) {
          <p class="ok">A reorganização cobre toda a carga horária.</p>
        } @else {
          <p class="alerta">O período não comporta toda a carga horária.</p>
        }

        <p>
          {{ previa.encontrosRemovidos.length }} encontro(s) a remover ·
          {{ previa.encontrosCriados.length }} a criar ·
          {{ previa.encontrosRealizadosPreservados }} realizado(s) preservado(s).
        </p>

        @for (aviso of previa.avisos; track $index) {
          <p class="alerta">{{ aviso }}</p>
        }
        @for (erro of previa.erros; track $index) {
          <p class="erro">{{ erro }}</p>
        }
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [disabled]="confirmando()" (click)="dialogRef.close(false)">Cancelar</button>
      <button
        mat-flat-button
        color="primary"
        [disabled]="confirmarDesabilitado"
        (click)="confirmar()">
        @if (confirmando()) {
          <mat-spinner diameter="20" />
        } @else {
          <span>Confirmar</span>
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .center {
        display: flex;
        justify-content: center;
        padding: 1rem 0;
      }

      .ok {
        color: #137333;
      }

      .alerta {
        color: #b06000;
      }

      .erro {
        color: #b3261e;
      }

      button[mat-flat-button] {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
      }
    `
  ]
})
export class ReorganizacaoDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<ReorganizacaoDialogComponent>);
  private readonly data = inject<ReorganizacaoDialogData>(MAT_DIALOG_DATA);
  private readonly agendaService = inject(AgendaService);
  private readonly snackBar = inject(MatSnackBar);

  readonly carregando = signal(true);
  readonly confirmando = signal(false);
  readonly previa = signal<PreviaReorganizacao | null>(null);

  get confirmarDesabilitado(): boolean {
    const previa = this.previa();
    return this.carregando() || this.confirmando() || !previa || previa.erros.length > 0;
  }

  ngOnInit(): void {
    this.agendaService.reorganizarPrevia(this.data.programacaoId).subscribe({
      next: (previa) => {
        this.previa.set(previa);
        this.carregando.set(false);
      },
      error: (err: unknown) => {
        this.carregando.set(false);
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.snackBar.open(detail ?? 'Não foi possível gerar a prévia da reorganização.', 'Fechar', {
          duration: 6000
        });
        this.dialogRef.close(false);
      }
    });
  }

  confirmar(): void {
    this.confirmando.set(true);
    this.agendaService.reorganizarConfirmar(this.data.programacaoId).subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.snackBar.open(detail ?? 'Não foi possível confirmar a reorganização.', 'Fechar', {
          duration: 6000
        });
        this.confirmando.set(false);
      }
    });
  }
}
