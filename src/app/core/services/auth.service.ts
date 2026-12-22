import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, finalize, map, shareReplay, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, PermissaoNome, PERMISSOES, TokenResponse, UsuarioAtual } from '../models/auth.models';

const ACCESS_TOKEN_KEY = 'sgiaa.access_token';
const REFRESH_TOKEN_KEY = 'sgiaa.refresh_token';

interface JwtPayload {
  sub?: string;
  name?: string;
  unique_name?: string;
  email?: string;
  exp?: number;
  permissao?: string | string[];
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'?: string;
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly accessToken = signal<string | null>(localStorage.getItem(ACCESS_TOKEN_KEY));
  private readonly tokenPayload = computed<JwtPayload | null>(() =>
    this.decodeToken(this.accessToken())
  );

  readonly tokenExpiraEm = computed<number | null>(() => {
    const exp = this.tokenPayload()?.exp;
    return typeof exp === 'number' ? exp * 1000 : null;
  });

  private refreshEmAndamento$: Observable<string> | null = null;

  isAuthenticated(): boolean {
    const expiraEm = this.tokenExpiraEm();
    return !!this.accessToken() && expiraEm != null && expiraEm > Date.now();
  }

  readonly permissions = computed<ReadonlySet<string>>(
    () => new Set(this.currentUser().permissoes.map((p) => p.toUpperCase()))
  );

  readonly canManageRecords = computed(() =>
    this.permissions().has(PERMISSOES.RegistrosGerenciar)
  );

  readonly canManageAptitudes = computed(() =>
    this.permissions().has(PERMISSOES.InstrutorAptidaoAlterar)
  );

  readonly canReorganize = computed(() =>
    this.permissions().has(PERMISSOES.CalendarioReorganizarPeriodos)
  );

  readonly currentUser = computed<UsuarioAtual>(() => {
    const payload = this.tokenPayload();
    const permissao = payload?.permissao;
    const permissoes = Array.isArray(permissao)
      ? permissao
      : permissao
        ? [permissao]
        : [];

    return {
      id: payload?.sub ?? null,
      nome:
        payload?.name ??
        payload?.unique_name ??
        payload?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ??
        'Usuário',
      email:
        payload?.email ??
        payload?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ??
        '',
      permissoes
    };
  });

  login(credenciais: LoginRequest): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(`${environment.apiUrl}/auth/login`, credenciais)
      .pipe(tap((res) => this.storeTokens(res)));
  }

  refresh(): Observable<TokenResponse> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('Sessão expirada.'));
    }

    return this.http
      .post<TokenResponse>(`${environment.apiUrl}/auth/refresh`, { refreshToken })
      .pipe(tap((res) => this.storeTokens(res)));
  }

  renovarToken(): Observable<string> {
    if (!this.refreshEmAndamento$) {
      this.refreshEmAndamento$ = this.refresh().pipe(
        map((res) => res.accessToken),
        finalize(() => {
          this.refreshEmAndamento$ = null;
        }),
        shareReplay(1)
      );
    }

    return this.refreshEmAndamento$;
  }

  logout(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    this.accessToken.set(null);
  }

  hasPermission(permission: PermissaoNome | string): boolean {
    return this.permissions().has(permission.toUpperCase());
  }

  getAccessToken(): string | null {
    return this.accessToken();
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  private storeTokens(res: TokenResponse): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, res.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
    this.accessToken.set(res.accessToken);
  }

  private decodeToken(token: string | null): JwtPayload | null {
    if (!token) {
      return null;
    }

    const partes = token.split('.');
    if (partes.length < 2) {
      return null;
    }

    try {
      const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes)) as JwtPayload;
    } catch {
      return null;
    }
  }
}
