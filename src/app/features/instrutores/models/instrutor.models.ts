export type StatusAtivo = 1 | 2;
export type StatusAptidao = 1 | 2 | 3;
export type DiaSemana = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type PeriodoDia = 1 | 2 | 3;

export type CurriculoTipo =
  | 'qualificacoes'
  | 'formacoes'
  | 'cursos'
  | 'certificacoes'
  | 'experiencias';

export interface Instrutor {
  id: number;
  nomeCompleto: string;
  telefonePessoal: string | null;
  telefoneAdicional: string | null;
  emailPessoal: string | null;
  emailCorporativo: string | null;
  escolaridade: string | null;
  possuiCertificacoes: boolean;
  situacao: StatusAtivo;
}

export interface InstrutorPayload {
  nomeCompleto: string;
  telefonePessoal?: string | null;
  telefoneAdicional?: string | null;
  emailPessoal?: string | null;
  emailCorporativo?: string | null;
  escolaridade?: string | null;
  possuiCertificacoes: boolean;
}

export interface CurriculoItem {
  id: number;
  instrutorId: number;
  titulo: string;
  instituicao: string | null;
  cargaHoraria: number | null;
  dataConclusao: string | null;
  descricao: string | null;
}

export interface CurriculoItemPayload {
  titulo: string;
  instituicao?: string | null;
  cargaHoraria?: number | null;
  dataConclusao?: string | null;
  descricao?: string | null;
}

export interface Disponibilidade {
  id: number;
  instrutorId: number;
  diaSemana: DiaSemana;
  periodoDia: PeriodoDia;
  horaInicio: string;
  horaFim: string;
}

export interface DisponibilidadePayload {
  diaSemana: DiaSemana;
  periodoDia: PeriodoDia;
  horaInicio: string;
  horaFim: string;
}

export interface Aptidao {
  id: number;
  instrutorId: number;
  disciplinaId: number;
  status: StatusAptidao;
}

export interface AptidaoPayload {
  disciplinaId: number;
}

export interface AvaliarAptidaoPayload {
  status: StatusAptidao;
}

export interface CurriculoConfig {
  rotulo: string;
  singular: string;
  campo: 'nome' | 'titulo';
  campoRotulo: string;
}

export const CURRICULO_CONFIG: Record<CurriculoTipo, CurriculoConfig> = {
  qualificacoes: { rotulo: 'Qualificações', singular: 'Qualificação', campo: 'nome', campoRotulo: 'Nome' },
  formacoes: { rotulo: 'Formações', singular: 'Formação', campo: 'titulo', campoRotulo: 'Título' },
  cursos: { rotulo: 'Cursos', singular: 'Curso', campo: 'nome', campoRotulo: 'Nome' },
  certificacoes: { rotulo: 'Certificações', singular: 'Certificação', campo: 'nome', campoRotulo: 'Nome' },
  experiencias: { rotulo: 'Experiências', singular: 'Experiência', campo: 'titulo', campoRotulo: 'Título' }
};

export const CURRICULO_TIPOS: CurriculoTipo[] = [
  'qualificacoes',
  'formacoes',
  'cursos',
  'certificacoes',
  'experiencias'
];

export const DIAS_SEMANA: { valor: DiaSemana; rotulo: string }[] = [
  { valor: 1, rotulo: 'Segunda' },
  { valor: 2, rotulo: 'Terça' },
  { valor: 3, rotulo: 'Quarta' },
  { valor: 4, rotulo: 'Quinta' },
  { valor: 5, rotulo: 'Sexta' },
  { valor: 6, rotulo: 'Sábado' },
  { valor: 7, rotulo: 'Domingo' }
];

export const PERIODOS_DIA: { valor: PeriodoDia; rotulo: string }[] = [
  { valor: 1, rotulo: 'Manhã' },
  { valor: 2, rotulo: 'Tarde' },
  { valor: 3, rotulo: 'Noite' }
];

export const STATUS_APTIDAO: { valor: StatusAptidao; rotulo: string }[] = [
  { valor: 1, rotulo: 'Pendente' },
  { valor: 2, rotulo: 'Apto' },
  { valor: 3, rotulo: 'Não apto' }
];

export const STATUS_APTIDAO_PENDENTE: StatusAptidao = 1;
export const STATUS_APTIDAO_APTO: StatusAptidao = 2;
export const STATUS_APTIDAO_NAO_APTO: StatusAptidao = 3;

export function rotuloDiaSemana(valor: DiaSemana): string {
  return DIAS_SEMANA.find((d) => d.valor === valor)?.rotulo ?? String(valor);
}

export function rotuloPeriodoDia(valor: PeriodoDia): string {
  return PERIODOS_DIA.find((p) => p.valor === valor)?.rotulo ?? String(valor);
}

export function rotuloStatusAptidao(valor: StatusAptidao): string {
  return STATUS_APTIDAO.find((s) => s.valor === valor)?.rotulo ?? String(valor);
}

export function formatarHora(hora: string | null): string {
  if (!hora) {
    return '—';
  }
  return hora.slice(0, 5);
}
