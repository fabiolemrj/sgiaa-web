import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { UsuarioService } from './usuario.service';

describe('UsuarioService', () => {
  let service: UsuarioService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UsuarioService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('deve listar usuários', () => {
    const esperado = [{ id: 1, nome: 'Admin', email: 'admin@sgiaa.test', ativo: true }];

    service.listar().subscribe((usuarios) => expect(usuarios).toEqual(esperado));

    const request = httpMock.expectOne(`${environment.apiUrl}/usuarios`);
    expect(request.request.method).toBe('GET');
    request.flush(esperado);
  });

  it('deve vincular e desvincular perfil de usuário', () => {
    service.vincularPerfil(10, 2).subscribe();
    const vincular = httpMock.expectOne(`${environment.apiUrl}/usuarios/10/perfis`);
    expect(vincular.request.method).toBe('POST');
    expect(vincular.request.body).toEqual({ perfilId: 2 });
    vincular.flush(null, { status: 204, statusText: 'No Content' });

    service.desvincularPerfil(10, 2).subscribe();
    const desvincular = httpMock.expectOne(`${environment.apiUrl}/usuarios/10/perfis/2`);
    expect(desvincular.request.method).toBe('DELETE');
    desvincular.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('deve vincular e desvincular permissão de perfil', () => {
    service.vincularPermissao(3, 5).subscribe();
    const vincular = httpMock.expectOne(`${environment.apiUrl}/perfis/3/permissoes`);
    expect(vincular.request.method).toBe('POST');
    expect(vincular.request.body).toEqual({ permissaoId: 5 });
    vincular.flush(null, { status: 204, statusText: 'No Content' });

    service.desvincularPermissao(3, 5).subscribe();
    const desvincular = httpMock.expectOne(`${environment.apiUrl}/perfis/3/permissoes/5`);
    expect(desvincular.request.method).toBe('DELETE');
    desvincular.flush(null, { status: 204, statusText: 'No Content' });
  });
});
