export interface Modulo {
  id: number;
  cursoId: number;
  nome: string;
  descricao: string | null;
  ordem: number;
  situacao: 1 | 2;
}

export interface ModuloPayload {
  nome: string;
  ordem: number;
  descricao?: string | null;
}

export interface CriarModuloPayload extends ModuloPayload {
  cursoId: number;
}
