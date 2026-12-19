import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { TurmaOcorrencia, TurmaOcorrenciaPayload } from '../models/turma-ocorrencia.models';

@Injectable({ providedIn: 'root' })
export class TurmaOcorrenciaService {
  private readonly http = inject(HttpClient);

  private base(turmaId: number): string {
    return `${environment.apiUrl}/turmas/${turmaId}/ocorrencias`;
  }

  listar(turmaId: number): Observable<TurmaOcorrencia[]> {
    return this.http.get<TurmaOcorrencia[]>(this.base(turmaId));
  }

  obterPorId(turmaId: number, id: number): Observable<TurmaOcorrencia> {
    return this.http.get<TurmaOcorrencia>(`${this.base(turmaId)}/${id}`);
  }

  criar(turmaId: number, payload: TurmaOcorrenciaPayload): Observable<TurmaOcorrencia> {
    return this.http.post<TurmaOcorrencia>(this.base(turmaId), payload);
  }

  atualizar(turmaId: number, id: number, payload: TurmaOcorrenciaPayload): Observable<void> {
    return this.http.put<void>(`${this.base(turmaId)}/${id}`, payload);
  }

  remover(turmaId: number, id: number): Observable<void> {
    return this.http.delete<void>(`${this.base(turmaId)}/${id}`);
  }
}
