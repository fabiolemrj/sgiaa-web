import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('deve enviar o access token armazenado no cabeçalho Authorization', () => {
    localStorage.setItem('sgiaa.access_token', 'token-atual');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);

    http.get('/api/v1/instrutores').subscribe();

    const request = httpMock.expectOne('/api/v1/instrutores');
    expect(request.request.headers.get('Authorization')).toBe('Bearer token-atual');
    request.flush([]);
  });

  it('deve renovar o token e repetir a requisição ao receber 401', () => {
    localStorage.setItem('sgiaa.access_token', 'token-expirado');
    localStorage.setItem('sgiaa.refresh_token', 'refresh-valido');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);

    let resultado: unknown;
    http.get('/api/v1/instrutores').subscribe((dados) => (resultado = dados));

    const original = httpMock.expectOne('/api/v1/instrutores');
    expect(original.request.headers.get('Authorization')).toBe('Bearer token-expirado');
    original.flush(null, { status: 401, statusText: 'Unauthorized' });

    const refresh = httpMock.expectOne(`${environment.apiUrl}/auth/refresh`);
    expect(refresh.request.method).toBe('POST');
    expect(refresh.request.body).toEqual({ refreshToken: 'refresh-valido' });
    refresh.flush({
      accessToken: 'token-novo',
      refreshToken: 'refresh-novo',
      expiraEm: new Date().toISOString()
    });

    const repetida = httpMock.expectOne('/api/v1/instrutores');
    expect(repetida.request.headers.get('Authorization')).toBe('Bearer token-novo');
    repetida.flush([{ id: 1 }]);

    expect(resultado).toEqual([{ id: 1 }]);
    expect(localStorage.getItem('sgiaa.access_token')).toBe('token-novo');
    expect(localStorage.getItem('sgiaa.refresh_token')).toBe('refresh-novo');
  });

  it('deve encerrar a sessão e redirecionar para o login quando a renovação falhar', () => {
    localStorage.setItem('sgiaa.access_token', 'token-expirado');
    localStorage.setItem('sgiaa.refresh_token', 'refresh-expirado');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    const navegar = spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));

    let erroRecebido = false;
    http.get('/api/v1/instrutores').subscribe({
      error: () => (erroRecebido = true)
    });

    httpMock
      .expectOne('/api/v1/instrutores')
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    httpMock
      .expectOne(`${environment.apiUrl}/auth/refresh`)
      .flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(erroRecebido).toBeTrue();
    expect(navegar).toHaveBeenCalledWith(['/login']);
    expect(localStorage.getItem('sgiaa.access_token')).toBeNull();
    expect(localStorage.getItem('sgiaa.refresh_token')).toBeNull();
  });
});
