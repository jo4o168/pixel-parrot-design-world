// Camada de dados em memória (mock). Para ligar ao banco depois, troque a
// implementação destas funções mantendo as mesmas assinaturas.
import { useMemo, useSyncExternalStore } from "react";
import { addDias, diffDias, hojeISO } from "@/lib/format";
import { canais, contasBancarias, contasIniciais, empresas, fornecedores, regrasIniciais } from "./mock";
import type { Conta, RegraFiltro, StatusExibicao } from "./types";

interface Estado {
  contas: Conta[];
  regras: RegraFiltro[];
  empresaId: string;
}

let estado: Estado = { contas: contasIniciais, regras: regrasIniciais, empresaId: "e1" };
const ouvintes = new Set<() => void>();
const emitir = () => ouvintes.forEach((l) => l());
const set = (fn: (e: Estado) => Estado) => {
  estado = fn(estado);
  emitir();
};
const subscribe = (l: () => void) => {
  ouvintes.add(l);
  return () => ouvintes.delete(l);
};

export function useEstado<T>(sel: (e: Estado) => T): T {
  return useSyncExternalStore(subscribe, () => sel(estado), () => sel(estado));
}
export const useContas = () => {
  const contas = useEstado((e) => e.contas);
  const empresaId = useEstado((e) => e.empresaId);
  return useMemo(() => contas.filter(c => (c.empresaId ?? "e1") === empresaId), [contas, empresaId]);
};
export const useRegras = () => useEstado((e) => e.regras);
export const useEmpresaId = () => useEstado((e) => e.empresaId);

export { canais, contasBancarias, empresas, fornecedores };
export const getFornecedor = (id: string) => fornecedores.find((f) => f.id === id);

const agoraIso = () => {
  const d = new Date();
  return `${hojeISO()}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

function atualizar(id: string, fn: (c: Conta) => Conta) {
  set((e) => ({ ...e, contas: e.contas.map((c) => (c.id === id ? fn(c) : c)) }));
}

export const acoes = {
  setEmpresa: (empresaId: string) => set((e) => ({ ...e, empresaId })),
  confirmar: (ids: string[]) =>
    ids.forEach((id) =>
      atualizar(id, (c) => ({
        ...c,
        status: "pendente",
        eventos: [...c.eventos, { tipo: "confirmada", em: agoraIso(), texto: "Confirmada por João Vitor" }],
      })),
    ),
  descartar: (ids: string[]) => ids.forEach((id) => atualizar(id, (c) => ({ ...c, status: "descartada" }))),
  salvar: (id: string, dados: Partial<Conta>, confirmar: boolean) =>
    atualizar(id, (c) => ({
      ...c,
      ...dados,
      camposBaixaConfianca: [],
      status: confirmar && c.status === "revisao" ? "pendente" : c.status,
      eventos: [
        ...c.eventos,
        { tipo: confirmar && c.status === "revisao" ? "confirmada" : "editada", em: agoraIso(), texto: confirmar && c.status === "revisao" ? "Editada e confirmada por João Vitor" : "Dados editados por João Vitor" },
      ],
    })),
  marcarPaga: (id: string) =>
    atualizar(id, (c) => ({
      ...c,
      status: "paga",
      pagaEm: hojeISO(),
      eventos: [...c.eventos, { tipo: "paga", em: agoraIso(), texto: "Marcada como paga por João Vitor" }],
    })),
  agendar: (id: string, data: string, banco: string) =>
    atualizar(id, (c) => ({
      ...c,
      status: "agendada",
      agendadaPara: data,
      eventos: [...c.eventos, { tipo: "agendada", em: agoraIso(), texto: `PIX agendado para ${data.split("-").reverse().join("/")} · ${banco}` }],
    })),
  salvarRegra: (r: RegraFiltro) =>
    set((e) => ({ ...e, regras: e.regras.some((x) => x.id === r.id) ? e.regras.map((x) => (x.id === r.id ? r : x)) : [...e.regras, r] })),
  removerRegra: (id: string) => set((e) => ({ ...e, regras: e.regras.filter((r) => r.id !== id) })),
};

/** Status mostrado ao usuário, derivado do status base e do vencimento. */
export function statusExibicao(c: Pick<Conta, "status" | "vencimento">, hoje = hojeISO()): StatusExibicao {
  if (c.status === "paga") return "paga";
  if (c.status === "revisao") return "revisao";
  if (c.status === "agendada") return "agendada";
  const d = diffDias(c.vencimento, hoje);
  if (d < 0) return "vencida";
  if (d <= 3) return "vence_breve";
  return "a_vencer";
}

export const ativas = (cs: Conta[]) => cs.filter((c) => c.status !== "descartada");
export const emAberto = (cs: Conta[]) => cs.filter((c) => c.status === "pendente" || c.status === "agendada");

export function resumoPainel(cs: Conta[], hoje = hojeISO()) {
  const abertas = emAberto(cs);
  const em7 = addDias(hoje, 7);
  const mes = hoje.slice(0, 7);
  return {
    prox7: abertas.filter((c) => c.vencimento >= hoje && c.vencimento <= em7).reduce((s, c) => s + c.valor, 0),
    mes: abertas.filter((c) => c.vencimento.slice(0, 7) === mes).reduce((s, c) => s + c.valor, 0),
    vencido: abertas.filter((c) => c.vencimento < hoje && c.status === "pendente").reduce((s, c) => s + c.valor, 0),
    revisao: cs.filter((c) => c.status === "revisao").length,
  };
}

/** Uma conta é possível duplicata quando outra ativa tem a mesma linha digitável. */
export function ehDuplicata(c: Conta, todas: Conta[]): boolean {
  if (!c.linhaDigitavel) return false;
  return todas.some((o) => o.id !== c.id && o.status !== "descartada" && o.linhaDigitavel === c.linhaDigitavel);
}
