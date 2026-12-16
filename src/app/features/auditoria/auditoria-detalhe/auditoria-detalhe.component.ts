import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { AuditoriaEvento, ORIGENS_OPERACAO } from '../models/auditoria.models';

@Component({
  selector: 'app-auditoria-detalhe',
  imports: [DatePipe, MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>Detalhe da auditoria</h2>

    <mat-dialog-content>
      <dl class="detalhes">
        <dt>Data/hora (UTC)</dt>
        <dd>{{ evento.dataHoraUtc | date: 'dd/MM/yyyy HH:mm:ss' : 'UTC' }}</dd>

        <dt>Módulo</dt>
        <dd>{{ evento.modulo }}</dd>

        <dt>Operação</dt>
        <dd>{{ evento.operacao }}</dd>

        <dt>Usuário</dt>
        <dd>{{ evento.usuarioId ?? '—' }}</dd>

        <dt>Entidade</dt>
        <dd>{{ entidade }}</dd>

        <dt>Resultado</dt>
        <dd>{{ evento.resultado ?? '—' }}</dd>

        <dt>Origem</dt>
        <dd>{{ origem }}</dd>

        <dt>Correlação</dt>
        <dd>{{ evento.correlacaoId ?? '—' }}</dd>
      </dl>

      @if (evento.valoresAnteriores) {
        <h3>Valores anteriores</h3>
        <pre>{{ evento.valoresAnteriores }}</pre>
      }

      @if (evento.valoresNovos) {
        <h3>Valores novos</h3>
        <pre>{{ evento.valoresNovos }}</pre>
      }
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Fechar</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .detalhes {
        display: grid;
        grid-template-columns: 140px 1fr;
        gap: 0.4rem 1rem;
        margin: 0;
      }

      dt {
        font-weight: 600;
      }

      dd {
        margin: 0;
        word-break: break-word;
      }

      pre {
        background: #f5f5f5;
        border-radius: 4px;
        padding: 0.75rem;
        overflow-x: auto;
        white-space: pre-wrap;
        word-break: break-word;
      }
    `
  ]
})
export class AuditoriaDetalheComponent {
  readonly evento = inject<AuditoriaEvento>(MAT_DIALOG_DATA);

  get entidade(): string {
    if (!this.evento.entidade && !this.evento.registroId) {
      return '—';
    }
    const registro = this.evento.registroId ? ` #${this.evento.registroId}` : '';
    return `${this.evento.entidade ?? '—'}${registro}`;
  }

  get origem(): string {
    return ORIGENS_OPERACAO.find((o) => o.valor === this.evento.origem)?.rotulo ?? '—';
  }
}
