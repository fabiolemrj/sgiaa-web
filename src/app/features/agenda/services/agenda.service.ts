import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AgendaFiltros,
  AgendaItem,
  AtualizarEncontroPayload,
  AtualizarProgramacaoPayload,
  ConfirmacaoGeracao,
  ConfirmacaoReorganizacao,
  CriarEncontroPayload,
  CriarProgramacaoPayload,
  Encontro,
  EncontroHistorico,
  PreviaGeracao,
  PreviaRecalculo,
  PreviaReorganizacao,
  Programacao,
  SituacaoEncontro
} from '../models/agenda.models';

@Injectable({ providedIn: 'root' })
export class AgendaService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}`;

  consultar(filtros: AgendaFiltros): Observable<AgendaItem[]> {
    let params = new HttpParams();
    if (filtros.dataInicio) {
      params = params.set('dataInicio', filtros.dataInicio);
    }
    if (filtros.dataFim) {
      params = params.set('dataFim', filtros.dataFim);
    }
    if (filtros.cursoId != null) {
      params = params.set('cursoId', String(filtros.cursoId));
    }
    if (filtros.disciplinaId != null) {
      params = params.set('disciplinaId', String(filtros.disciplinaId));
    }
    if (filtros.instrutorId != null) {
      params = params.set('instrutorId', String(filtros.instrutorId));
    }
    if (filtros.turmaId != null) {
      params = params.set('turmaId', String(filtros.turmaId));
    }
    return this.http.get<AgendaItem[]>(`${this.base}/agenda`, { params });
  }

  listarProgramacoes(turmaId?: number): Observable<Programacao[]> {
    let params = new HttpParams();
    if (turmaId != null) {
      params = params.set('turmaId', String(turmaId));
    }
    return this.http.get<Programacao[]>(`${this.base}/programacoes`, { params });
  }

  obterProgramacao(id: number): Observable<Programacao> {
    return this.http.get<Programacao>(`${this.base}/programacoes/${id}`);
  }

  criarProgramacao(payload: CriarProgramacaoPayload): Observable<Programacao> {
    return this.http.post<Programacao>(`${this.base}/programacoes`, payload);
  }

  atualizarProgramacao(id: number, payload: AtualizarProgramacaoPayload): Observable<void> {
    return this.http.put<void>(`${this.base}/programacoes/${id}`, payload);
  }

  removerProgramacao(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/programacoes/${id}`);
  }

  gerarPrevia(id: number): Observable<PreviaGeracao> {
    return this.http.post<PreviaGeracao>(`${this.base}/programacoes/${id}/gerar-previa`, {});
  }

  confirmarGeracao(id: number): Observable<ConfirmacaoGeracao> {
    return this.http.post<ConfirmacaoGeracao>(`${this.base}/programacoes/${id}/confirmar-geracao`, {});
  }

  recalcularPrevia(id: number): Observable<PreviaRecalculo> {
    return this.http.post<PreviaRecalculo>(`${this.base}/programacoes/${id}/recalcular-previa`, {});
  }

  listarEncontros(programacaoId?: number): Observable<Encontro[]> {
    let params = new HttpParams();
    if (programacaoId != null) {
      params = params.set('programacaoId', String(programacaoId));
    }
    return this.http.get<Encontro[]>(`${this.base}/encontros`, { params });
  }

  obterEncontro(id: number): Observable<Encontro> {
    return this.http.get<Encontro>(`${this.base}/encontros/${id}`);
  }

  criarEncontro(payload: CriarEncontroPayload): Observable<Encontro> {
    return this.http.post<Encontro>(`${this.base}/encontros`, payload);
  }

  remanejarEncontro(id: number, payload: AtualizarEncontroPayload): Observable<void> {
    return this.http.put<void>(`${this.base}/encontros/${id}`, payload, {
      headers: { 'Idempotency-Key': this.novaChaveIdempotencia() }
    });
  }

  alterarSituacao(id: number, situacao: SituacaoEncontro): Observable<void> {
    return this.http.post<void>(
      `${this.base}/encontros/${id}/situacao`,
      { situacao },
      { headers: { 'Idempotency-Key': this.novaChaveIdempotencia() } }
    );
  }

  obterHistorico(id: number): Observable<EncontroHistorico[]> {
    return this.http.get<EncontroHistorico[]>(`${this.base}/encontros/${id}/historico`);
  }

  reorganizarPrevia(programacaoId: number): Observable<PreviaReorganizacao> {
    return this.http.post<PreviaReorganizacao>(
      `${this.base}/agenda/reorganizacoes/previa`,
      {},
      { params: new HttpParams().set('programacaoId', String(programacaoId)) }
    );
  }

  reorganizarConfirmar(programacaoId: number): Observable<ConfirmacaoReorganizacao> {
    return this.http.post<ConfirmacaoReorganizacao>(
      `${this.base}/agenda/reorganizacoes/confirmar`,
      {},
      {
        params: new HttpParams().set('programacaoId', String(programacaoId)),
        headers: { 'Idempotency-Key': this.novaChaveIdempotencia() }
      }
    );
  }

  private novaChaveIdempotencia(): string {
    return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}
