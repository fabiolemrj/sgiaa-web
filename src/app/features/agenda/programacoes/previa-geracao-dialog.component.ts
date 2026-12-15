import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { formatarHora, PreviaGeracao } from '../models/agenda.models';

@Component({
  selector: 'app-previa-geracao-dialog',
  imports: [MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>Prévia da geração</h2>
    <mat-dialog-content>
      @if (data.completa) {
        <p class="ok">Carga horária totalmente coberta pelo período.</p>
      } @else {
        <p class="alerta">O período não comporta toda a carga horária.</p>
      }

      <p><strong>{{ data.encontros.length }}</strong> encontro(s) previsto(s).</p>

      <ul class="lista">
        @for (encontro of data.encontros; track $index) {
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
export class PreviaGeracaoDialogComponent {
  readonly dialogRef = inject(MatDialogRef<PreviaGeracaoDialogComponent>);
  readonly data = inject<PreviaGeracao>(MAT_DIALOG_DATA);

  hora = formatarHora;
}
