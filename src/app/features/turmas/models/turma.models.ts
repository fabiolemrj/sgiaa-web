export type SituacaoTurma = 1 | 2 | 3;

export interface Turma {
  id: number;
  codigo: string;
  cursoId: number;
  periodoLetivoId: number | null;
  dataInicio: string;
  dataFim: string;
  quantidadeAlunos: number;
  situacao: SituacaoTurma;
}

export interface TurmaPayload {
  codigo: string;
  dataInicio: string;
  dataFim: string;
  quantidadeAlunos: number;
  periodoLetivoId?: number | null;
}

export interface CriarTurmaPayload extends TurmaPayload {
  cursoId: number;
}
