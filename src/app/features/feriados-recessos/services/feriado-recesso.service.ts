import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { FeriadoRecesso, FeriadoRecessoPayload } from '../models/feriado-recesso.models';

@Injectable({ providedIn: 'root' })
export class FeriadoRecessoService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/feriados-recessos`;

  listar(): Observable<FeriadoRecesso[]> {
    return this.http.get<FeriadoRecesso[]>(this.base);
  }

  criar(payload: FeriadoRecessoPayload): Observable<FeriadoRecesso> {
    return this.http.post<FeriadoRecesso>(this.base, payload);
  }

  atualizar(id: number, payload: FeriadoRecessoPayload): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, payload);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
