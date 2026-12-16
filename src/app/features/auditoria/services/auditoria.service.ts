import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuditoriaEvento, AuditoriaFiltros, ResultadoPaginado } from '../models/auditoria.models';

@Injectable({ providedIn: 'root' })
export class AuditoriaService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/auditoria`;

  consultar(filtros: AuditoriaFiltros): Observable<ResultadoPaginado<AuditoriaEvento>> {
    let params = new HttpParams();

    const adicionar = (chave: string, valor: string | number | null | undefined): void => {
      if (valor === null || valor === undefined) {
        return;
      }
      const texto = String(valor).trim();
      if (texto.length > 0) {
        params = params.set(chave, texto);
      }
    };

    adicionar('modulo', filtros.modulo);
    adicionar('operacao', filtros.operacao);
    adicionar('usuarioId', filtros.usuarioId);
    adicionar('entidade', filtros.entidade);
    adicionar('registroId', filtros.registroId);
    adicionar('resultado', filtros.resultado);
    adicionar('origem', filtros.origem);
    adicionar('dataInicio', filtros.dataInicio);
    adicionar('dataFim', filtros.dataFim);
    params = params.set('pagina', String(filtros.pagina));
    params = params.set('tamanhoPagina', String(filtros.tamanhoPagina));

    return this.http.get<ResultadoPaginado<AuditoriaEvento>>(this.base, { params });
  }
}
