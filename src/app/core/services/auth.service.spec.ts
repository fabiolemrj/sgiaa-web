import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { PERMISSOES } from '../models/auth.models';
import { AuthService } from './auth.service';

function criarToken(permissoes: string[], exp?: number): string {
  const payload = btoa(JSON.stringify({ nome: 'Usuário Teste', permissao: permissoes, exp }));
  return `${btoa('{}')}.${payload}.assinatura`;
}

function criarServicoComToken(token: string): AuthService {
  localStorage.setItem('sgiaa.access_token', token);
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting()]
  });
  return TestBed.inject(AuthService);
}

describe('AuthService', () => {
  afterEach(() => localStorage.clear());

  it('não deve liberar escrita para o perfil Consulta sem permissões', () => {
    const service = criarServicoComToken(criarToken([]));

    expect(service.canManageRecords()).toBeFalse();
    expect(service.canManageAptitudes()).toBeFalse();
    expect(service.canReorganize()).toBeFalse();
    expect(service.hasPermission(PERMISSOES.RegistrosGerenciar)).toBeFalse();
  });

  it('deve liberar escrita e permissões específicas conforme o token', () => {
    const service = criarServicoComToken(
      criarToken([
        PERMISSOES.RegistrosGerenciar,
        PERMISSOES.InstrutorAptidaoAlterar,
        PERMISSOES.CalendarioReorganizarPeriodos
      ])
    );

    expect(service.canManageRecords()).toBeTrue();
    expect(service.canManageAptitudes()).toBeTrue();
    expect(service.canReorganize()).toBeTrue();
    expect(service.hasPermission('registros_gerenciar')).toBeTrue();
  });

  it('deve considerar autenticado somente quando o token é válido e não expirou', () => {
    const expFuturo = Math.floor(Date.now() / 1000) + 3600;
    expect(criarServicoComToken(criarToken([], expFuturo)).isAuthenticated()).toBeTrue();

    const expPassado = Math.floor(Date.now() / 1000) - 10;
    expect(criarServicoComToken(criarToken([], expPassado)).isAuthenticated()).toBeFalse();

    expect(criarServicoComToken(criarToken([])).isAuthenticated()).toBeFalse();
    expect(criarServicoComToken('token-invalido').isAuthenticated()).toBeFalse();
  });

  it('deve compartilhar uma única renovação em andamento e armazenar os novos tokens', () => {
    const expFuturo = Math.floor(Date.now() / 1000) + 3600;
    const service = criarServicoComToken(criarToken([], expFuturo));
    localStorage.setItem('sgiaa.refresh_token', 'refresh-valido');
    const httpTesting = TestBed.inject(HttpTestingController);

    const tokens: string[] = [];
    service.renovarToken().subscribe((token) => tokens.push(token));
    service.renovarToken().subscribe((token) => tokens.push(token));

    const refresh = httpTesting.expectOne(`${environment.apiUrl}/auth/refresh`);
    expect(refresh.request.method).toBe('POST');
    expect(refresh.request.body).toEqual({ refreshToken: 'refresh-valido' });

    const novoToken = criarToken([], expFuturo);
    refresh.flush({
      accessToken: novoToken,
      refreshToken: 'refresh-novo',
      expiraEm: new Date().toISOString()
    });

    expect(tokens).toEqual([novoToken, novoToken]);
    expect(service.isAuthenticated()).toBeTrue();
    expect(localStorage.getItem('sgiaa.refresh_token')).toBe('refresh-novo');
    httpTesting.verify();
  });
});
