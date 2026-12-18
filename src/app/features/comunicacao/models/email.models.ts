export type ResultadoEnvioEmail = 1 | 2;

export interface PreviaEmailPayload {
  instrutorId: number;
  programacaoId: number;
  observacoes?: string | null;
}

export interface PreviaEmail {
  instrutorId: number;
  instrutorNome: string;
  programacaoId: number;
  disciplinaId: number;
  disciplinaNome: string;
  emailCorporativo: string | null;
  emailPessoal: string | null;
  enderecoSugerido: string;
  assunto: string;
  corpo: string;
  observacoes: string | null;
}

export interface EnviarEmailPayload {
  instrutorId: number;
  programacaoId: number;
  enderecoDestino: string;
  assunto: string;
  corpo: string;
  observacoes?: string | null;
  emailsCopia?: string | null;
}

export interface EnvioEmailResultado {
  id: number;
  enviado: boolean;
  resultado: ResultadoEnvioEmail;
  detalheFalha: string | null;
  dataHoraUtc: string;
}

export interface EmailEnvioHistorico {
  id: number;
  instrutorId: number;
  instrutorNome: string;
  programacaoId: number | null;
  disciplinaId: number | null;
  disciplinaNome: string;
  enderecoDestino: string;
  emailsCopia: string | null;
  dataHoraUtc: string;
  usuarioResponsavelId: number | null;
  usuarioResponsavelNome: string | null;
  assunto: string;
  observacoes: string | null;
  resultado: ResultadoEnvioEmail;
  detalheFalha: string | null;
}

export const RESULTADO_ENVIO_EMAIL: { valor: ResultadoEnvioEmail; rotulo: string }[] = [
  { valor: 1, rotulo: 'Enviado' },
  { valor: 2, rotulo: 'Falha' }
];

export function rotuloResultadoEnvio(valor: ResultadoEnvioEmail): string {
  return RESULTADO_ENVIO_EMAIL.find((r) => r.valor === valor)?.rotulo ?? String(valor);
}
