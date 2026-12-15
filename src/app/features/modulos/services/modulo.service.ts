import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CriarModuloPayload, Modulo, ModuloPayload } from '../models/modulo.models';

@Injectable({ providedIn: 'root' })
export class ModuloService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/modulos`;

  listar(): Observable<Modulo[]> {
    return this.http.get<Modulo[]>(this.base);
  }

  criar(payload: CriarModuloPayload): Observable<Modulo> {
    return this.http.post<Modulo>(this.base, payload);
  }

  atualizar(id: number, payload: ModuloPayload): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, payload);
  }

  inativar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
