import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { AuditoriaService } from './auditoria.service';

describe('AuditoriaService', () => {
  let service: AuditoriaService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuditoriaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('deve enviar filtros e paginação como query params', () => {
    service
      .consultar({
        modulo: 'Agenda',
        operacao: 'Reorganizar',
        usuarioId: 7,
        entidade: 'Programacao',
        registroId: '1',
        resultado: 'Sucesso',
        origem: 2,
        dataInicio: '2026-01-01T00:00:00.000Z',
        dataFim: '2026-01-31T23:59:59.000Z',
        pagina: 2,
        tamanhoPagina: 50
      })
      .subscribe();

    const request = httpMock.expectOne(
      (req) =>
        req.url === `${environment.apiUrl}/auditoria` &&
        req.method === 'GET' &&
        req.params.get('modulo') === 'Agenda' &&
        req.params.get('operacao') === 'Reorganizar' &&
        req.params.get('usuarioId') === '7' &&
        req.params.get('entidade') === 'Programacao' &&
        req.params.get('registroId') === '1' &&
        req.params.get('resultado') === 'Sucesso' &&
        req.params.get('origem') === '2' &&
        req.params.get('dataInicio') === '2026-01-01T00:00:00.000Z' &&
        req.params.get('dataFim') === '2026-01-31T23:59:59.000Z' &&
        req.params.get('pagina') === '2' &&
        req.params.get('tamanhoPagina') === '50'
    );

    expect(request.request.method).toBe('GET');
    request.flush({ itens: [], pagina: 2, tamanhoPagina: 50, totalItens: 0, totalPaginas: 0 });
  });

  it('deve omitir filtros vazios', () => {
    service
      .consultar({
        modulo: '   ',
        operacao: '',
        usuarioId: null,
        origem: null,
        pagina: 1,
        tamanhoPagina: 20
      })
      .subscribe();

    const request = httpMock.expectOne(
      (req) =>
        req.url === `${environment.apiUrl}/auditoria` &&
        !req.params.has('modulo') &&
        !req.params.has('operacao') &&
        !req.params.has('usuarioId') &&
        !req.params.has('origem') &&
        req.params.get('pagina') === '1' &&
        req.params.get('tamanhoPagina') === '20'
    );

    expect(request.request.method).toBe('GET');
    request.flush({ itens: [], pagina: 1, tamanhoPagina: 20, totalItens: 0, totalPaginas: 0 });
  });
});
