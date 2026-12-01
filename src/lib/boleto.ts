// Geração e validação de linha digitável de boleto bancário (47 dígitos, padrão FEBRABAN).

export function mod10(digits: string): number {
  let sum = 0;
  let weight = 2;
  for (let i = digits.length - 1; i >= 0; i--) {
    let p = Number(digits[i]) * weight;
    if (p > 9) p = Math.floor(p / 10) + (p % 10);
    sum += p;
    weight = weight === 2 ? 1 : 2;
  }
  const r = sum % 10;
  return r === 0 ? 0 : 10 - r;
}

export function mod11Barcode(digits43: string): number {
  let sum = 0;
  let weight = 2;
  for (let i = digits43.length - 1; i >= 0; i--) {
    sum += Number(digits43[i]) * weight;
    weight = weight === 9 ? 2 : weight + 1;
  }
  const r = 11 - (sum % 11);
  return r === 0 || r === 10 || r === 11 ? 1 : r;
}

const BASE = Date.UTC(1997, 9, 7);
export function fatorVencimento(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const days = Math.round((Date.UTC(y ?? 2000, (m ?? 1) - 1, d ?? 1) - BASE) / 86400000);
  const f = days >= 10000 ? days - 9000 : days;
  return String(f).padStart(4, "0");
}

/** Monta linha digitável válida a partir de banco, campo livre (25 dígitos), vencimento e valor. */
export function gerarLinhaDigitavel(banco: string, campoLivre: string, vencimentoIso: string, valor: number): string {
  const moeda = "9";
  const fator = fatorVencimento(vencimentoIso);
  const valorStr = String(Math.round(valor * 100)).padStart(10, "0");
  const semDv = banco + moeda + fator + valorStr + campoLivre;
  const dv = mod11Barcode(semDv);
  const c1 = banco + moeda + campoLivre.slice(0, 5);
  const c2 = campoLivre.slice(5, 15);
  const c3 = campoLivre.slice(15, 25);
  return `${c1}${mod10(c1)}${c2}${mod10(c2)}${c3}${mod10(c3)}${dv}${fator}${valorStr}`;
}

export function linhaParaCodigoBarras(linha: string): string {
  const l = linha.replace(/\D/g, "");
  return l.slice(0, 4) + l.slice(32, 33) + l.slice(33, 47) + l.slice(4, 9) + l.slice(10, 20) + l.slice(21, 31);
}

export interface ValidacaoLinha {
  valida: boolean;
  campos: [boolean, boolean, boolean];
  dvGeral: boolean;
}

export function validarLinhaDigitavel(linha: string): ValidacaoLinha {
  const l = linha.replace(/\D/g, "");
  if (l.length !== 47) return { valida: false, campos: [false, false, false], dvGeral: false };
  const c1 = mod10(l.slice(0, 9)) === Number(l[9]);
  const c2 = mod10(l.slice(10, 20)) === Number(l[20]);
  const c3 = mod10(l.slice(21, 31)) === Number(l[31]);
  const bar = linhaParaCodigoBarras(l);
  const dvGeral = mod11Barcode(bar.slice(0, 4) + bar.slice(5)) === Number(bar[4]);
  return { valida: c1 && c2 && c3 && dvGeral, campos: [c1, c2, c3], dvGeral };
}

export function formatarLinha(linha: string): string {
  const l = linha.replace(/\D/g, "");
  if (l.length !== 47) return linha;
  return `${l.slice(0, 5)}.${l.slice(5, 10)} ${l.slice(10, 15)}.${l.slice(15, 21)} ${l.slice(21, 26)}.${l.slice(26, 32)} ${l[32]} ${l.slice(33)}`;
}
