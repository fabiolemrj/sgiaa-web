import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CriarDisciplinaPayload, Disciplina, DisciplinaPayload } from '../models/disciplina.models';

@Injectable({ providedIn: 'root' })
export class DisciplinaService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/disciplinas`;

  listar(): Observable<Disciplina[]> {
    return this.http.get<Disciplina[]>(this.base);
  }

  criar(payload: CriarDisciplinaPayload): Observable<Disciplina> {
    return this.http.post<Disciplina>(this.base, payload);
  }

  atualizar(id: number, payload: DisciplinaPayload): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, payload);
  }

  inativar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
