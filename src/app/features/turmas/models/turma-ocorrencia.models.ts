export type TipoOcorrenciaTurma = 1 | 2 | 3 | 4 | 5;

export interface TurmaOcorrencia {
  id: number;
  turmaId: number;
  tipo: TipoOcorrenciaTurma;
  dataOcorrencia: string;
  descricao: string;
  pontuacao: number | null;
  instrutorId: number | null;
  instrutorNome: string | null;
}

export interface TurmaOcorrenciaPayload {
  tipo: TipoOcorrenciaTurma;
  dataOcorrencia: string;
  descricao: string;
  pontuacao?: number | null;
  instrutorId?: number | null;
}

export interface TipoOcorrenciaOpcao {
  valor: TipoOcorrenciaTurma;
  rotulo: string;
}

export const TIPOS_OCORRENCIA_TURMA: readonly TipoOcorrenciaOpcao[] = [
  { valor: 1, rotulo: 'Problema' },
  { valor: 2, rotulo: 'Deficiência' },
  { valor: 3, rotulo: 'Caso de sucesso' },
  { valor: 4, rotulo: 'Observação de participante' },
  { valor: 5, rotulo: 'Pontuação do instrutor' }
];

export function rotuloTipoOcorrencia(tipo: TipoOcorrenciaTurma): string {
  return TIPOS_OCORRENCIA_TURMA.find((opcao) => opcao.valor === tipo)?.rotulo ?? 'Ocorrência';
}

export function classeTipoOcorrencia(tipo: TipoOcorrenciaTurma): string {
  switch (tipo) {
    case 1:
      return 'problema';
    case 2:
      return 'deficiencia';
    case 3:
      return 'sucesso';
    case 4:
      return 'observacao';
    default:
      return 'pontuacao';
  }
}

export function formatarDataOcorrencia(valor: string): string {
  const [ano, mes, dia] = valor.split('-');
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : valor;
}
