import type { Conta } from './types';
import { getFornecedor } from './store';
import { fmtBRL, hojeISO, diffDias } from '@/lib/format';
export interface FiltrosContas { aba?: string; q?: string; categoria?: string; fornecedor?: string; inicio?: string; fim?: string; min?: string; max?: string; grupo?: string }
export function filtrarContas(contas: Conta[], f: FiltrosContas, hoje = hojeISO()) {
  return contas.filter(c => {
    if (c.status === 'descartada' || c.status === 'revisao') return false;
    if (f.aba === 'pagas' && c.status !== 'paga') return false;
    if (f.aba === 'vencidas' && (c.status === 'paga' || c.vencimento >= hoje)) return false;
    if ((!f.aba || f.aba === 'a-vencer') && (c.status === 'paga' || c.vencimento < hoje)) return false;
    if (f.categoria && c.categoria !== f.categoria) return false;
    if (f.fornecedor && c.fornecedorId !== f.fornecedor) return false;
    if (f.inicio && c.vencimento < f.inicio) return false;
    if (f.fim && c.vencimento > f.fim) return false;
    if (f.min && c.valor < Number(f.min)) return false;
    if (f.max && c.valor > Number(f.max)) return false;
    const q = f.q?.toLowerCase().trim();
    if (q && !`${getFornecedor(c.fornecedorId)?.nome} ${c.descricao} ${c.valor} ${fmtBRL(c.valor)} ${c.linhaDigitavel ?? ''}`.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a,b) => a.vencimento.localeCompare(b.vencimento));
}
export function pontualidade(contas: Conta[]) {
  const pagas = contas.filter(c => c.status === 'paga' && c.pagaEm);
  const emDia = pagas.filter(c => c.pagaEm && c.pagaEm <= c.vencimento);
  const atraso = pagas.length - emDia.length;
  const evitados = emDia.reduce((sum,c) => sum + c.valor * (0.02 + 0.01 * 7 / 30),0);
  return { emDia: emDia.length, atraso, evitados };
}
export function csvContas(contas: Conta[]) {
  const cell = (v: string) => `"${v.replaceAll('"','""')}"`;
  return '\uFEFF' + [['Vencimento','Fornecedor','Descrição','Categoria','Canal','Valor (R$)','Status'], ...contas.map(c => [c.vencimento.split('-').reverse().join('/'),getFornecedor(c.fornecedorId)?.nome ?? '',c.descricao,c.categoria,c.canal,c.valor.toFixed(2).replace('.',','),c.status])].map(row => row.map(cell).join(';')).join('\r\n');
}
export function baixarCSV(contas: Conta[]) {
  const url = URL.createObjectURL(new Blob([csvContas(contas)],{type:'text/csv;charset=utf-8;'}));
  const a = document.createElement('a'); a.href = url; a.download = `centerpay-contas-${hojeISO()}.csv`; a.click(); URL.revokeObjectURL(url);
}
