import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { formatarHora, PreviaRecalculo } from '../models/agenda.models';

@Component({
  selector: 'app-previa-recalculo-dialog',
  imports: [MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>Prévia do recálculo</h2>
    <mat-dialog-content>
      @if (data.completa) {
        <p class="ok">Carga horária totalmente coberta.</p>
      } @else {
        <p class="alerta">O período não comporta toda a carga horária.</p>
      }

      <p>
        {{ data.encontrosRealizadosPreservados }} encontro(s) realizado(s) preservado(s) ·
        {{ data.encontrosCanceladosPreservados ?? 0 }} cancelado(s) preservado(s) ·
        {{ data.encontrosFuturosSubstituidos }} futuro(s) reorganizado(s).
      </p>

      @if (data.novaDataInicial && data.novaDataFinal) {
        <p>Novo período: {{ data.novaDataInicial }} a {{ data.novaDataFinal }}</p>
      }

      <ul class="lista">
        @for (encontro of data.encontrosFuturos; track $index) {
          <li>
            {{ encontro.data }} — {{ hora(encontro.horaInicio) }} às {{ hora(encontro.horaFim) }}
            ({{ encontro.duracaoMinutos }} min)
          </li>
        }
      </ul>

      @for (aviso of data.avisos; track $index) {
        <p class="alerta">{{ aviso }}</p>
      }
      @for (erro of data.erros; track $index) {
        <p class="erro">{{ erro }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Fechar</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .lista {
        max-height: 240px;
        overflow-y: auto;
        margin: 0.5rem 0;
        padding-left: 1.25rem;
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
    `
  ]
})
export class PreviaRecalculoDialogComponent {
  readonly dialogRef = inject(MatDialogRef<PreviaRecalculoDialogComponent>);
  readonly data = inject<PreviaRecalculo>(MAT_DIALOG_DATA);

  hora = formatarHora;
}
