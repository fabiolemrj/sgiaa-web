export interface LoginRequest {
  email: string;
  senha: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiraEm: string;
}

export interface UsuarioAtual {
  id: string | null;
  nome: string;
  email: string;
  permissoes: string[];
}
