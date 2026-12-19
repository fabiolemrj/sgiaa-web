import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { TurmaOcorrenciaPayload } from '../models/turma-ocorrencia.models';
import { TurmaOcorrenciaService } from './turma-ocorrencia.service';

describe('TurmaOcorrenciaService', () => {
  let service: TurmaOcorrenciaService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TurmaOcorrenciaService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('deve listar ocorrências da turma no endpoint correto', () => {
    service.listar(10).subscribe();

    const req = httpTesting.expectOne(`${environment.apiUrl}/turmas/10/ocorrencias`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('deve criar ocorrência com o payload informado', () => {
    const payload: TurmaOcorrenciaPayload = {
      tipo: 5,
      dataOcorrencia: '2026-12-19',
      descricao: 'Pontuação',
      pontuacao: 9,
      instrutorId: 3
    };

    service.criar(10, payload).subscribe();

    const req = httpTesting.expectOne(`${environment.apiUrl}/turmas/10/ocorrencias`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ id: 1 });
  });

  it('deve atualizar e remover ocorrência pelo id', () => {
    const payload: TurmaOcorrenciaPayload = {
      tipo: 1,
      dataOcorrencia: '2026-12-19',
      descricao: 'Problema',
      pontuacao: null,
      instrutorId: null
    };

    service.atualizar(10, 5, payload).subscribe();
    const atualizar = httpTesting.expectOne(`${environment.apiUrl}/turmas/10/ocorrencias/5`);
    expect(atualizar.request.method).toBe('PUT');
    expect(atualizar.request.body).toEqual(payload);
    atualizar.flush(null);

    service.remover(10, 5).subscribe();
    const remover = httpTesting.expectOne(`${environment.apiUrl}/turmas/10/ocorrencias/5`);
    expect(remover.request.method).toBe('DELETE');
    remover.flush(null);
  });
});
