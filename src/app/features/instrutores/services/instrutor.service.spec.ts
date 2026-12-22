import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { InstrutorService } from './instrutor.service';

describe('InstrutorService', () => {
  let service: InstrutorService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(InstrutorService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('deve consultar instrutores aptos filtrando pela disciplina', () => {
    service.listarAptosPorDisciplina(7).subscribe();

    const req = httpTesting.expectOne(
      `${environment.apiUrl}/instrutores/aptos?disciplinaId=7`
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('disciplinaId')).toBe('7');
    req.flush([]);
  });
});
