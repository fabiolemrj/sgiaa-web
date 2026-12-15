import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Curso, CursoPayload } from '../models/curso.models';

@Injectable({ providedIn: 'root' })
export class CursoService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/cursos`;

  listar(): Observable<Curso[]> {
    return this.http.get<Curso[]>(this.base);
  }

  criar(payload: CursoPayload): Observable<Curso> {
    return this.http.post<Curso>(this.base, payload);
  }

  atualizar(id: number, payload: CursoPayload): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, payload);
  }

  inativar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
