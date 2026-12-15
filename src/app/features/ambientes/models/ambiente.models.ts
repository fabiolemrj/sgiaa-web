export interface Ambiente {
  id: number;
  nome: string;
  descricao: string | null;
  capacidadeMaxima: number;
  situacao: 1 | 2;
}

export interface AmbientePayload {
  nome: string;
  capacidadeMaxima: number;
  descricao?: string | null;
}
