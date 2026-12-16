import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface SistemaTecnologia {
  nome: string;
  versao: string;
}

export interface SistemaLicenca {
  nome: string;
  identificador: string;
  url: string;
  resumo: string;
}

export interface SistemaDireitosAutorais {
  titular: string;
  ano: number;
  texto: string;
}

export interface SistemaInformacoes {
  nome: string;
  descricao: string;
  versaoApi: string;
  ambiente: string;
  licenca: SistemaLicenca;
  direitosAutorais: SistemaDireitosAutorais;
  repositorioUrl: string | null;
  tecnologias: SistemaTecnologia[];
}

@Injectable({ providedIn: 'root' })
export class SistemaService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/sistema`;

  obterInformacoes(): Observable<SistemaInformacoes> {
    return this.http.get<SistemaInformacoes>(`${this.base}/informacoes`);
  }
}
