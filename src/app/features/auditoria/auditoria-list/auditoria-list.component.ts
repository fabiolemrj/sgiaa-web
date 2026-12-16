import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuditoriaDetalheComponent } from '../auditoria-detalhe/auditoria-detalhe.component';
import {
  AuditoriaEvento,
  AuditoriaFiltros,
  ORIGENS_OPERACAO,
  OrigemOperacao
} from '../models/auditoria.models';
import { AuditoriaService } from '../services/auditoria.service';

@Component({
  selector: 'app-auditoria-list',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './auditoria-list.component.html',
  styleUrl: './auditoria-list.component.scss'
})
export class AuditoriaListComponent implements OnInit {
  private readonly auditoriaService = inject(AuditoriaService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = [
    'dataHoraUtc',
    'usuarioId',
    'modulo',
    'operacao',
    'entidade',
    'resultado',
    'origem',
    'acoes'
  ];
  readonly origens = ORIGENS_OPERACAO;

  readonly itens = signal<AuditoriaEvento[]>([]);
  readonly total = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(20);
  readonly loading = signal(false);

  readonly filtros = new FormGroup({
    modulo: new FormControl(''),
    operacao: new FormControl(''),
    usuarioId: new FormControl(''),
    entidade: new FormControl(''),
    registroId: new FormControl(''),
    resultado: new FormControl(''),
    origem: new FormControl<OrigemOperacao | null>(null),
    dataInicio: new FormControl(''),
    dataFim: new FormControl('')
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.auditoriaService.consultar(this.montarFiltros()).subscribe({
      next: (resultado) => {
        this.itens.set(resultado.itens);
        this.total.set(resultado.totalItens);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.snackBar.open(detail ?? 'Não foi possível carregar a auditoria.', 'Fechar', {
          duration: 6000
        });
      }
    });
  }

  filtrar(): void {
    this.pageIndex.set(0);
    this.carregar();
  }

  limpar(): void {
    this.filtros.reset({ origem: null });
    this.pageIndex.set(0);
    this.carregar();
  }

  onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.carregar();
  }

  abrirDetalhes(evento: AuditoriaEvento): void {
    this.dialog.open(AuditoriaDetalheComponent, {
      width: '560px',
      data: evento
    });
  }

  origemRotulo(origem: OrigemOperacao): string {
    return this.origens.find((o) => o.valor === origem)?.rotulo ?? '—';
  }

  private montarFiltros(): AuditoriaFiltros {
    const valor = this.filtros.getRawValue();
    const usuarioTexto = (valor.usuarioId ?? '').trim();
    const usuarioId = usuarioTexto.length > 0 ? Number(usuarioTexto) : null;

    return {
      modulo: valor.modulo ?? '',
      operacao: valor.operacao ?? '',
      usuarioId: usuarioId !== null && Number.isFinite(usuarioId) ? usuarioId : null,
      entidade: valor.entidade ?? '',
      registroId: valor.registroId ?? '',
      resultado: valor.resultado ?? '',
      origem: valor.origem,
      dataInicio: this.paraUtcIso(valor.dataInicio),
      dataFim: this.paraUtcIso(valor.dataFim),
      pagina: this.pageIndex() + 1,
      tamanhoPagina: this.pageSize()
    };
  }

  private paraUtcIso(valor: string | null | undefined): string | null {
    if (!valor) {
      return null;
    }
    const data = new Date(valor);
    return Number.isNaN(data.getTime()) ? null : data.toISOString();
  }
}
