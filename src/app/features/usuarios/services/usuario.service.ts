import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  CriarUsuarioPayload,
  Perfil,
  PerfilPayload,
  Permissao,
  Usuario,
  UsuarioPayload
} from '../models/usuario.models';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}`;

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.base}/usuarios`);
  }

  criar(payload: CriarUsuarioPayload): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.base}/usuarios`, payload);
  }

  atualizar(id: number, payload: UsuarioPayload): Observable<void> {
    return this.http.put<void>(`${this.base}/usuarios/${id}`, payload);
  }

  trocarSenha(id: number, novaSenha: string): Observable<void> {
    return this.http.post<void>(`${this.base}/usuarios/${id}/senha`, { novaSenha });
  }

  ativar(id: number): Observable<void> {
    return this.http.post<void>(`${this.base}/usuarios/${id}/ativar`, {});
  }

  inativar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/usuarios/${id}`);
  }

  listarPerfisDoUsuario(usuarioId: number): Observable<Perfil[]> {
    return this.http.get<Perfil[]>(`${this.base}/usuarios/${usuarioId}/perfis`);
  }

  vincularPerfil(usuarioId: number, perfilId: number): Observable<void> {
    return this.http.post<void>(`${this.base}/usuarios/${usuarioId}/perfis`, { perfilId });
  }

  desvincularPerfil(usuarioId: number, perfilId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/usuarios/${usuarioId}/perfis/${perfilId}`);
  }

  listarPerfis(): Observable<Perfil[]> {
    return this.http.get<Perfil[]>(`${this.base}/perfis`);
  }

  criarPerfil(payload: PerfilPayload): Observable<Perfil> {
    return this.http.post<Perfil>(`${this.base}/perfis`, payload);
  }

  atualizarPerfil(id: number, payload: PerfilPayload): Observable<void> {
    return this.http.put<void>(`${this.base}/perfis/${id}`, payload);
  }

  removerPerfil(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/perfis/${id}`);
  }

  listarPermissoes(): Observable<Permissao[]> {
    return this.http.get<Permissao[]>(`${this.base}/permissoes`);
  }

  listarPermissoesDoPerfil(perfilId: number): Observable<Permissao[]> {
    return this.http.get<Permissao[]>(`${this.base}/perfis/${perfilId}/permissoes`);
  }

  vincularPermissao(perfilId: number, permissaoId: number): Observable<void> {
    return this.http.post<void>(`${this.base}/perfis/${perfilId}/permissoes`, { permissaoId });
  }

  desvincularPermissao(perfilId: number, permissaoId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/perfis/${perfilId}/permissoes/${permissaoId}`);
  }
}
