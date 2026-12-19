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

export const PERMISSOES = {
  CalendarioReorganizarPeriodos: 'CALENDARIO_REORGANIZAR_PERIODOS',
  UsuariosAdministrar: 'USUARIOS_ADMINISTRAR',
  InstrutorAptidaoAlterar: 'INSTRUTOR_APTIDAO_ALTERAR',
  EmailEnviar: 'EMAIL_ENVIAR',
  AuditoriaConsultar: 'AUDITORIA_CONSULTAR',
  RegistrosGerenciar: 'REGISTROS_GERENCIAR'
} as const;

export type PermissaoNome = (typeof PERMISSOES)[keyof typeof PERMISSOES];
