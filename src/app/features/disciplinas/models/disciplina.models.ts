export interface Disciplina {
  id: number;
  moduloId: number;
  nome: string;
  descricao: string | null;
  cargaHoraria: number;
  situacao: 1 | 2;
  duracaoPadraoMinutos: number | null;
  duracaoEspecificaMinutos: number | null;
}

export interface DisciplinaPayload {
  nome: string;
  cargaHoraria: number;
  descricao?: string | null;
  duracaoPadraoMinutos?: number | null;
  duracaoEspecificaMinutos?: number | null;
}

export interface CriarDisciplinaPayload extends DisciplinaPayload {
  moduloId: number;
}
