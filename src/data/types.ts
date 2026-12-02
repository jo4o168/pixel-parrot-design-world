export type Canal = "email" | "whatsapp" | "telegram" | "upload";
export type Confianca = "alta" | "media" | "baixa";
export type StatusBase = "revisao" | "pendente" | "agendada" | "paga" | "descartada";
export type StatusExibicao = "revisao" | "a_vencer" | "vence_breve" | "vencida" | "agendada" | "paga";
export type Frequencia = "mensal" | "semanal" | "quinzenal" | "avulso";

export interface Empresa {
  id: string;
  nome: string;
  cnpj: string;
}

export interface Fornecedor {
  id: string;
  nome: string;
  razaoSocial: string;
  cnpj: string;
  categoria: string;
  frequencia: Frequencia;
  dominio: string;
  /** Dia do mês em que o boleto costuma chegar (para alerta de ausência). */
  diaChegadaEsperado?: number;
  /** Histórico de valores pagos, mais antigo primeiro (últimos 6 meses). */
  historico: { mes: string; valor: number }[];
}

export interface Evento {
  tipo: "capturada" | "extraida" | "confirmada" | "agendada" | "paga" | "editada";
  em: string;
  texto: string;
}

export interface Conta {
  id: string;
  fornecedorId: string;
  empresaId?: string;
  beneficiario?: string;
  cnpj?: string;
  descricao: string;
  categoria: string;
  centroCusto: string;
  canal: Canal;
  remetente: string;
  assunto: string;
  capturadaEm: string;
  valor: number;
  vencimento: string;
  linhaDigitavel?: string;
  codigoBarras?: string;
  pix?: string;
  confianca: Confianca;
  camposBaixaConfianca: string[];
  status: StatusBase;
  duplicataDe?: string;
  observacoes?: string;
  pagaEm?: string;
  agendadaPara?: string;
  eventos: Evento[];
}

export interface CanalInfo {
  id: Canal;
  nome: string;
  detalhe: string;
  conectado: boolean;
  ultimaSync: string;
  capturadasMes: number;
}

export interface RegraFiltro {
  id: string;
  condicoes: { campo: string; operador: string; valor: string }[];
  juncao: "E" | "OU";
  acao: "capturar" | "ignorar";
  ativa: boolean;
}

export interface ContaBancaria {
  id: string;
  banco: string;
  agencia: string;
  conta: string;
  saldo: number;
}
