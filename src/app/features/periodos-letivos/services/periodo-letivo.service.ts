import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PeriodoLetivo, PeriodoLetivoPayload } from '../models/periodo-letivo.models';

@Injectable({ providedIn: 'root' })
export class PeriodoLetivoService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/periodos-letivos`;

  listar(): Observable<PeriodoLetivo[]> {
    return this.http.get<PeriodoLetivo[]>(this.base);
  }

  criar(payload: PeriodoLetivoPayload): Observable<PeriodoLetivo> {
    return this.http.post<PeriodoLetivo>(this.base, payload);
  }

  atualizar(id: number, payload: PeriodoLetivoPayload): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, payload);
  }

  inativar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
