import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { SistemaService } from './sistema.service';

describe('SistemaService', () => {
  let service: SistemaService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(SistemaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('deve consultar as informações públicas do sistema', () => {
    service.obterInformacoes().subscribe((dados) => {
      expect(dados.nome).toBe('SGIAA');
      expect(dados.licenca.identificador).toBe('AGPL-3.0');
    });

    const request = httpMock.expectOne(`${environment.apiUrl}/sistema/informacoes`);
    expect(request.request.method).toBe('GET');
    request.flush({
      nome: 'SGIAA',
      descricao: 'Sistema de Gestão de Instrutores e Agenda Acadêmica',
      versaoApi: '1.0.0',
      ambiente: 'Development',
      licenca: {
        nome: 'GNU Affero General Public License v3.0',
        identificador: 'AGPL-3.0',
        url: 'https://www.gnu.org/licenses/agpl-3.0.html',
        resumo: 'Software livre.'
      },
      direitosAutorais: {
        titular: 'Titular não informado',
        ano: 2026,
        texto: 'Copyright © 2026 Titular não informado.'
      },
      repositorioUrl: null,
      tecnologias: [{ nome: 'API ASP.NET Core', versao: '1.0.0' }]
    });
  });
});
