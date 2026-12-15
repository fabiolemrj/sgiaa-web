export type SituacaoCurso = 1 | 2;

export interface Curso {
  id: number;
  nome: string;
  descricao: string | null;
  cargaHorariaTotal: number;
  situacao: SituacaoCurso;
}

export interface CursoPayload {
  nome: string;
  cargaHorariaTotal: number;
  descricao?: string | null;
}
