import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter
} from '@angular/router';
import { Observable, firstValueFrom, isObservable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { authGuard } from './auth.guard';

function criarToken(exp: number): string {
  const payload = btoa(JSON.stringify({ nome: 'Usuário Teste', permissao: [], exp }));
  return `${btoa('{}')}.${payload}.assinatura`;
}

async function executarGuard(): Promise<boolean | UrlTree> {
  const resultado = TestBed.runInInjectionContext(() =>
    authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
  );

  if (isObservable(resultado)) {
    return await firstValueFrom(resultado as Observable<boolean | UrlTree>);
  }

  return await Promise.resolve(
    resultado as boolean | UrlTree | Promise<boolean | UrlTree>
  );
}

describe('authGuard', () => {
  let httpTesting: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    httpTesting = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  it('deve permitir a navegação com token válido', async () => {
    localStorage.setItem(
      'sgiaa.access_token',
      criarToken(Math.floor(Date.now() / 1000) + 3600)
    );

    expect(await executarGuard()).toBeTrue();
  });

  it('deve deslogar e redirecionar para o login quando não há token válido nem refresh token', async () => {
    localStorage.setItem('sgiaa.access_token', 'token-invalido');

    const resultado = await executarGuard();

    expect(resultado).toEqual(router.createUrlTree(['/login']));
    expect(localStorage.getItem('sgiaa.access_token')).toBeNull();
    expect(localStorage.getItem('sgiaa.refresh_token')).toBeNull();
  });

  it('deve renovar o token expirado e permitir a navegação', async () => {
    localStorage.setItem(
      'sgiaa.access_token',
      criarToken(Math.floor(Date.now() / 1000) - 10)
    );
    localStorage.setItem('sgiaa.refresh_token', 'refresh-valido');

    const promessa = executarGuard();
    const refresh = httpTesting.expectOne(`${environment.apiUrl}/auth/refresh`);
    expect(refresh.request.method).toBe('POST');
    expect(refresh.request.body).toEqual({ refreshToken: 'refresh-valido' });
    refresh.flush({
      accessToken: criarToken(Math.floor(Date.now() / 1000) + 3600),
      refreshToken: 'refresh-novo',
      expiraEm: new Date().toISOString()
    });

    expect(await promessa).toBeTrue();
    expect(localStorage.getItem('sgiaa.refresh_token')).toBe('refresh-novo');
  });

  it('deve deslogar e redirecionar para o login quando a renovação falhar', async () => {
    localStorage.setItem(
      'sgiaa.access_token',
      criarToken(Math.floor(Date.now() / 1000) - 10)
    );
    localStorage.setItem('sgiaa.refresh_token', 'refresh-expirado');

    const promessa = executarGuard();
    httpTesting
      .expectOne(`${environment.apiUrl}/auth/refresh`)
      .flush(null, { status: 401, statusText: 'Unauthorized' });

    const resultado = await promessa;

    expect(resultado).toEqual(router.createUrlTree(['/login']));
    expect(localStorage.getItem('sgiaa.access_token')).toBeNull();
    expect(localStorage.getItem('sgiaa.refresh_token')).toBeNull();
  });
});
