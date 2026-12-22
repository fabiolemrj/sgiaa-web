import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  Aptidao,
  AptidaoPayload,
  AvaliarAptidaoPayload,
  CurriculoItem,
  CurriculoItemPayload,
  CurriculoTipo,
  CURRICULO_CONFIG,
  Disponibilidade,
  DisponibilidadePayload,
  Instrutor,
  InstrutorPayload
} from '../models/instrutor.models';

@Injectable({ providedIn: 'root' })
export class InstrutorService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/instrutores`;

  listar(): Observable<Instrutor[]> {
    return this.http.get<Instrutor[]>(this.base);
  }

  obterPorId(id: number): Observable<Instrutor> {
    return this.http.get<Instrutor>(`${this.base}/${id}`);
  }

  criar(payload: InstrutorPayload): Observable<Instrutor> {
    return this.http.post<Instrutor>(this.base, payload);
  }

  atualizar(id: number, payload: InstrutorPayload): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, payload);
  }

  listarAptosPorDisciplina(disciplinaId: number): Observable<Instrutor[]> {
    return this.http.get<Instrutor[]>(`${this.base}/aptos`, {
      params: new HttpParams().set('disciplinaId', String(disciplinaId))
    });
  }

  inativar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  ativar(id: number): Observable<void> {
    return this.http.post<void>(`${this.base}/${id}/ativar`, {});
  }

  listarCurriculo(instrutorId: number, tipo: CurriculoTipo): Observable<CurriculoItem[]> {
    const campo = CURRICULO_CONFIG[tipo].campo;
    return this.http
      .get<Record<string, unknown>[]>(`${this.base}/${instrutorId}/${tipo}`)
      .pipe(
        map((itens) =>
          itens.map((item) => ({
            id: item['id'] as number,
            instrutorId: item['instrutorId'] as number,
            titulo: (item[campo] as string | null) ?? '',
            instituicao: (item['instituicao'] as string | null) ?? null,
            cargaHoraria: (item['cargaHoraria'] as number | null) ?? null,
            dataConclusao: (item['dataConclusao'] as string | null) ?? null,
            descricao: (item['descricao'] as string | null) ?? null
          }))
        )
      );
  }

  criarCurriculo(
    instrutorId: number,
    tipo: CurriculoTipo,
    payload: CurriculoItemPayload
  ): Observable<CurriculoItem> {
    return this.http.post<CurriculoItem>(
      `${this.base}/${instrutorId}/${tipo}`,
      this.toCurriculoPayload(tipo, payload)
    );
  }

  atualizarCurriculo(
    instrutorId: number,
    tipo: CurriculoTipo,
    id: number,
    payload: CurriculoItemPayload
  ): Observable<void> {
    return this.http.put<void>(
      `${this.base}/${instrutorId}/${tipo}/${id}`,
      this.toCurriculoPayload(tipo, payload)
    );
  }

  removerCurriculo(instrutorId: number, tipo: CurriculoTipo, id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${instrutorId}/${tipo}/${id}`);
  }

  listarDisponibilidades(instrutorId: number): Observable<Disponibilidade[]> {
    return this.http.get<Disponibilidade[]>(`${this.base}/${instrutorId}/disponibilidades`);
  }

  criarDisponibilidade(
    instrutorId: number,
    payload: DisponibilidadePayload
  ): Observable<Disponibilidade> {
    return this.http.post<Disponibilidade>(
      `${this.base}/${instrutorId}/disponibilidades`,
      payload
    );
  }

  atualizarDisponibilidade(
    instrutorId: number,
    id: number,
    payload: DisponibilidadePayload
  ): Observable<void> {
    return this.http.put<void>(
      `${this.base}/${instrutorId}/disponibilidades/${id}`,
      payload
    );
  }

  removerDisponibilidade(instrutorId: number, id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${instrutorId}/disponibilidades/${id}`);
  }

  listarAptidoes(instrutorId: number): Observable<Aptidao[]> {
    return this.http.get<Aptidao[]>(`${this.base}/${instrutorId}/aptidoes`);
  }

  criarAptidao(instrutorId: number, payload: AptidaoPayload): Observable<Aptidao> {
    return this.http.post<Aptidao>(`${this.base}/${instrutorId}/aptidoes`, payload);
  }

  avaliarAptidao(
    instrutorId: number,
    id: number,
    payload: AvaliarAptidaoPayload
  ): Observable<void> {
    return this.http.put<void>(
      `${this.base}/${instrutorId}/aptidoes/${id}/avaliar`,
      payload
    );
  }

  removerAptidao(instrutorId: number, id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${instrutorId}/aptidoes/${id}`);
  }

  private toCurriculoPayload(
    tipo: CurriculoTipo,
    payload: CurriculoItemPayload
  ): Record<string, unknown> {
    const campo = CURRICULO_CONFIG[tipo].campo;
    return {
      [campo]: payload.titulo,
      instituicao: payload.instituicao ?? null,
      cargaHoraria: payload.cargaHoraria ?? null,
      dataConclusao: payload.dataConclusao ?? null,
      descricao: payload.descricao ?? null
    };
  }
}
