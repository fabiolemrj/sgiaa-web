import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CriarTurmaPayload, Turma, TurmaPayload } from '../models/turma.models';

@Injectable({ providedIn: 'root' })
export class TurmaService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/turmas`;

  listar(): Observable<Turma[]> {
    return this.http.get<Turma[]>(this.base);
  }

  obterPorId(id: number): Observable<Turma> {
    return this.http.get<Turma>(`${this.base}/${id}`);
  }

  criar(payload: CriarTurmaPayload): Observable<Turma> {
    return this.http.post<Turma>(this.base, payload);
  }

  atualizar(id: number, payload: TurmaPayload): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, payload);
  }

  cancelar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
