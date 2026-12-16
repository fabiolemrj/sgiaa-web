export interface Usuario {
  id: number;
  nome: string;
  email: string;
  ativo: boolean;
}

export interface UsuarioPayload {
  nome: string;
  email: string;
}

export interface CriarUsuarioPayload extends UsuarioPayload {
  senha: string;
}

export interface Perfil {
  id: number;
  nome: string;
  descricao: string | null;
}

export interface PerfilPayload {
  nome: string;
  descricao?: string | null;
}

export interface Permissao {
  id: number;
  nome: string;
  descricao: string | null;
}
