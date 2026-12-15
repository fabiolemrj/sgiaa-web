import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Ambiente, AmbientePayload } from '../models/ambiente.models';

@Injectable({ providedIn: 'root' })
export class AmbienteService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/ambientes`;

  listar(): Observable<Ambiente[]> {
    return this.http.get<Ambiente[]>(this.base);
  }

  criar(payload: AmbientePayload): Observable<Ambiente> {
    return this.http.post<Ambiente>(this.base, payload);
  }

  atualizar(id: number, payload: AmbientePayload): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, payload);
  }

  inativar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
