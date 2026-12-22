export type DiaSemana = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type SituacaoEncontro = 1 | 2 | 3 | 4 | 5;
export type OrigemOperacao = 1 | 2;

export interface Programacao {
  id: number;
  cursoId: number;
  moduloId: number;
  disciplinaId: number;
  turmaId: number;
  instrutorId: number | null;
  ambienteId: number | null;
  dataInicial: string;
  dataFinal: string;
  diasSemana: DiaSemana[];
  horaInicio: string;
  horaFim: string;
}

export interface CriarProgramacaoPayload {
  cursoId: number;
  moduloId: number;
  disciplinaId: number;
  turmaId: number;
  instrutorId: number | null;
  ambienteId: number | null;
  dataInicial: string;
  dataFinal: string;
  diasSemana: DiaSemana[];
  horaInicio: string;
  horaFim: string;
}

export interface AtualizarProgramacaoPayload {
  instrutorId: number | null;
  ambienteId: number | null;
  dataInicial: string;
  dataFinal: string;
  diasSemana: DiaSemana[];
  horaInicio: string;
  horaFim: string;
}

export interface Encontro {
  id: number;
  programacaoId: number;
  data: string;
  horaInicio: string;
  horaFim: string;
  duracaoMinutos: number;
  instrutorId: number | null;
  ambienteId: number | null;
  situacao: SituacaoEncontro;
  /** Encontro remanejado manualmente: a data fica fixa nas reorganizações. */
  fixo?: boolean;
}

export interface CriarEncontroPayload {
  programacaoId: number;
  data: string;
  horaInicio: string;
  horaFim: string;
  duracaoMinutos: number;
  instrutorId: number | null;
  ambienteId: number | null;
}

export interface AtualizarEncontroPayload {
  data: string;
  horaInicio: string;
  horaFim: string;
  instrutorId: number | null;
  ambienteId: number | null;
}

export interface EncontroHistorico {
  id: number;
  encontroId: number;
  dataHoraUtc: string;
  descricao: string;
  origem: OrigemOperacao;
  usuarioId: number | null;
}

export interface AgendaItem {
  encontroId: number;
  programacaoId: number;
  data: string;
  horaInicio: string;
  horaFim: string;
  duracaoMinutos: number;
  situacao: SituacaoEncontro;
  cursoNome: string | null;
  disciplinaNome: string | null;
  turmaCodigo: string | null;
  instrutorNome: string | null;
  ambienteNome: string | null;
}

export interface AgendaFiltros {
  dataInicio?: string | null;
  dataFim?: string | null;
  cursoId?: number | null;
  disciplinaId?: number | null;
  instrutorId?: number | null;
  turmaId?: number | null;
}

export interface PreviaEncontroItem {
  disciplinaId: number;
  data: string;
  horaInicio: string;
  horaFim: string;
  duracaoMinutos: number;
}

export interface PreviaGeracao {
  completa: boolean;
  encontros: PreviaEncontroItem[];
  avisos: string[];
  erros: string[];
}

export interface ConfirmacaoGeracao {
  programacaoId: number;
  encontrosGerados: number;
  encontroIds: number[];
}

export interface PreviaRecalculo {
  completa: boolean;
  encontrosFuturos: PreviaEncontroItem[];
  encontrosRealizadosPreservados: number;
  encontrosFuturosSubstituidos: number;
  avisos: string[];
  erros: string[];
  encontrosCanceladosPreservados?: number;
  encontrosFixadosPreservados?: number;
  novaDataInicial?: string | null;
  novaDataFinal?: string | null;
  ultimaDataOcupada?: string | null;
}

export interface PreviaReorganizacaoProgramacao {
  programacaoId: number;
  disciplinaId: number;
  completa: boolean;
  encontrosReorganizados: Encontro[];
  encontrosCriados: PreviaEncontroItem[];
  encontrosRealizadosPreservados: number;
  encontrosCanceladosPreservados: number;
  encontrosFixadosPreservados?: number;
  dataInicial: string;
  dataFinal: string;
  avisos: string[];
  erros: string[];
}

export interface PreviaReorganizacao {
  completa: boolean;
  programacoes: PreviaReorganizacaoProgramacao[];
  erros: string[];
}

export interface ReorganizacaoProgramacaoResultado {
  programacaoId: number;
  disciplinaId: number;
  encontrosReorganizados: number;
  encontrosCriados: number;
  encontrosCanceladosPreservados: number;
  dataInicial: string;
  dataFinal: string;
}

export interface ConfirmacaoReorganizacao {
  programacaoId: number;
  programacoes: ReorganizacaoProgramacaoResultado[];
}

export const DIAS_SEMANA: { valor: DiaSemana; rotulo: string }[] = [
  { valor: 1, rotulo: 'Segunda' },
  { valor: 2, rotulo: 'Terça' },
  { valor: 3, rotulo: 'Quarta' },
  { valor: 4, rotulo: 'Quinta' },
  { valor: 5, rotulo: 'Sexta' },
  { valor: 6, rotulo: 'Sábado' },
  { valor: 7, rotulo: 'Domingo' }
];

export const SITUACAO_ENCONTRO: { valor: SituacaoEncontro; rotulo: string }[] = [
  { valor: 1, rotulo: 'Programada' },
  { valor: 2, rotulo: 'Realizada' },
  { valor: 3, rotulo: 'Cancelada' },
  { valor: 4, rotulo: 'Remarcada' },
  { valor: 5, rotulo: 'Pendente' }
];

export const ORIGEM_OPERACAO: { valor: OrigemOperacao; rotulo: string }[] = [
  { valor: 1, rotulo: 'Web' },
  { valor: 2, rotulo: 'Mobile' }
];

export function rotuloDiaSemana(valor: DiaSemana): string {
  return DIAS_SEMANA.find((d) => d.valor === valor)?.rotulo ?? String(valor);
}

export function rotuloSituacaoEncontro(valor: SituacaoEncontro): string {
  return SITUACAO_ENCONTRO.find((s) => s.valor === valor)?.rotulo ?? String(valor);
}

export function rotuloOrigemOperacao(valor: OrigemOperacao): string {
  return ORIGEM_OPERACAO.find((o) => o.valor === valor)?.rotulo ?? String(valor);
}

export function formatarHora(hora: string | null | undefined): string {
  if (!hora) {
    return '—';
  }
  return hora.slice(0, 5);
}

export function rotulosDias(dias: DiaSemana[] | null | undefined): string {
  if (!dias || dias.length === 0) {
    return '—';
  }
  return dias.map((d) => rotuloDiaSemana(d).slice(0, 3)).join(', ');
}
