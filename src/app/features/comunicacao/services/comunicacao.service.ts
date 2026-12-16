import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  EmailEnvioHistorico,
  EnviarEmailPayload,
  EnvioEmailResultado,
  PreviaEmail,
  PreviaEmailPayload
} from '../models/email.models';

@Injectable({ providedIn: 'root' })
export class ComunicacaoService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/emails`;

  prepararPrevia(payload: PreviaEmailPayload): Observable<PreviaEmail> {
    return this.http.post<PreviaEmail>(`${this.base}/previa`, payload);
  }

  enviar(payload: EnviarEmailPayload): Observable<EnvioEmailResultado> {
    return this.http.post<EnvioEmailResultado>(`${this.base}/enviar`, payload);
  }

  listarHistorico(instrutorId?: number, programacaoId?: number): Observable<EmailEnvioHistorico[]> {
    let params = new HttpParams();
    if (instrutorId != null) {
      params = params.set('instrutorId', String(instrutorId));
    }
    if (programacaoId != null) {
      params = params.set('programacaoId', String(programacaoId));
    }
    return this.http.get<EmailEnvioHistorico[]>(this.base, { params });
  }
}
