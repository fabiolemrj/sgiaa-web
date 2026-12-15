export interface FeriadoRecesso {
  id: number;
  nome: string;
  dataInicio: string;
  dataFim: string | null;
  descricao: string | null;
}

export interface FeriadoRecessoPayload {
  nome: string;
  dataInicio: string;
  dataFim?: string | null;
  descricao?: string | null;
}
