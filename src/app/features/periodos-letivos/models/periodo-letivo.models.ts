export interface PeriodoLetivo {
  id: number;
  nome: string;
  dataInicial: string;
  dataFinal: string;
  situacao: 1 | 2;
}

export interface PeriodoLetivoPayload {
  nome: string;
  dataInicial: string;
  dataFinal: string;
}
