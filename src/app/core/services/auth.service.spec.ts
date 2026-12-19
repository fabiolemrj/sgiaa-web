import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PERMISSOES } from '../models/auth.models';
import { AuthService } from './auth.service';

function criarToken(permissoes: string[]): string {
  const payload = btoa(JSON.stringify({ nome: 'Usuário Teste', permissao: permissoes }));
  return `${btoa('{}')}.${payload}.assinatura`;
}

describe('AuthService', () => {
  function criarServicoComPermissoes(permissoes: string[]): AuthService {
    localStorage.setItem('sgiaa.access_token', criarToken(permissoes));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    return TestBed.inject(AuthService);
  }

  afterEach(() => localStorage.clear());

  it('não deve liberar escrita para o perfil Consulta sem permissões', () => {
    const service = criarServicoComPermissoes([]);

    expect(service.canManageRecords()).toBeFalse();
    expect(service.canManageAptitudes()).toBeFalse();
    expect(service.canReorganize()).toBeFalse();
    expect(service.hasPermission(PERMISSOES.RegistrosGerenciar)).toBeFalse();
  });

  it('deve liberar escrita e permissões específicas conforme o token', () => {
    const service = criarServicoComPermissoes([
      PERMISSOES.RegistrosGerenciar,
      PERMISSOES.InstrutorAptidaoAlterar,
      PERMISSOES.CalendarioReorganizarPeriodos
    ]);

    expect(service.canManageRecords()).toBeTrue();
    expect(service.canManageAptitudes()).toBeTrue();
    expect(service.canReorganize()).toBeTrue();
    expect(service.hasPermission('registros_gerenciar')).toBeTrue();
  });
});
