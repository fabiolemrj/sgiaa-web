import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { EncontroHistorico, rotuloOrigemOperacao } from '../models/agenda.models';

@Component({
  selector: 'app-historico-dialog',
  imports: [MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>Histórico do encontro</h2>
    <mat-dialog-content>
      @if (data.length === 0) {
        <p>Sem registros de histórico.</p>
      } @else {
        <ul class="lista">
          @for (registro of data; track registro.id) {
            <li>
              <strong>{{ dataHora(registro.dataHoraUtc) }}</strong>
              — {{ registro.descricao }}
              <span class="origem">({{ origemRotulo(registro.origem) }})</span>
            </li>
          }
        </ul>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Fechar</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .lista {
        margin: 0.5rem 0;
        padding-left: 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .origem {
        color: rgba(0, 0, 0, 0.6);
        font-size: 0.85rem;
      }
    `
  ]
})
export class HistoricoDialogComponent {
  readonly dialogRef = inject(MatDialogRef<HistoricoDialogComponent>);
  readonly data = inject<EncontroHistorico[]>(MAT_DIALOG_DATA);

  readonly origemRotulo = rotuloOrigemOperacao;

  dataHora(valor: string): string {
    return new Date(valor).toLocaleString('pt-BR');
  }
}
