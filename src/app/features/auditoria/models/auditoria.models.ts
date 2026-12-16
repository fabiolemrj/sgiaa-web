export type OrigemOperacao = 1 | 2;

export interface AuditoriaEvento {
  id: number;
  usuarioId: number | null;
  dataHoraUtc: string;
  modulo: string;
  operacao: string;
  entidade: string | null;
  registroId: string | null;
  valoresAnteriores: string | null;
  valoresNovos: string | null;
  resultado: string | null;
  origem: OrigemOperacao;
  correlacaoId: string | null;
}

export interface AuditoriaFiltros {
  modulo?: string;
  operacao?: string;
  usuarioId?: number | null;
  entidade?: string;
  registroId?: string;
  resultado?: string;
  origem?: OrigemOperacao | null;
  dataInicio?: string | null;
  dataFim?: string | null;
  pagina: number;
  tamanhoPagina: number;
}

export interface ResultadoPaginado<T> {
  itens: T[];
  pagina: number;
  tamanhoPagina: number;
  totalItens: number;
  totalPaginas: number;
}

export const ORIGENS_OPERACAO: { valor: OrigemOperacao; rotulo: string }[] = [
  { valor: 1, rotulo: 'Web' },
  { valor: 2, rotulo: 'Mobile' }
];
