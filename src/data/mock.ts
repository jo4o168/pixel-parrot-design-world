import { gerarLinhaDigitavel, linhaParaCodigoBarras } from "@/lib/boleto";
import { addDias, hojeISO, MESES, toISO } from "@/lib/format";
import type { CanalInfo, Conta, ContaBancaria, Empresa, Fornecedor, RegraFiltro } from "./types";

// Gerador pseudoaleatório com semente fixa: mocks idênticos no servidor e no navegador.
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
const rand = rng(42);
const digitos = (n: number) => Array.from({ length: n }, () => Math.floor(rand() * 10)).join("");

export const empresas: Empresa[] = [
  { id: "e1", nome: "Padaria Pão de Ouro Ltda", cnpj: "23456789000199" },
  { id: "e2", nome: "Ouro Café Expresso ME", cnpj: "34567890000199" },
  { id: "e3", nome: "Theodoro & Filhos Comércio", cnpj: "45678901000199" },
];

const ultimosMeses = (() => {
  const d = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const m = new Date(d.getFullYear(), d.getMonth() - 5 + i, 1);
    return `${MESES[m.getMonth()]}/${String(m.getFullYear()).slice(2)}`;
  });
})();
const hist = (vals: number[]) => vals.map((valor, i) => ({ mes: ultimosMeses[i] ?? "", valor }));

export const fornecedores: Fornecedor[] = [
  { id: "f1", nome: "CPFL Paulista", razaoSocial: "Companhia Paulista de Força e Luz", cnpj: "33050196000199", categoria: "Energia", frequencia: "mensal", dominio: "cpfl.com.br", diaChegadaEsperado: 5, historico: hist([1182.4, 1240.9, 1311.37, 1298.1, 1402.55, 1487.32]) },
  { id: "f2", nome: "Sabesp", razaoSocial: "Cia. de Saneamento Básico do Estado de SP", cnpj: "43776517000199", categoria: "Água", frequencia: "mensal", dominio: "sabesp.com.br", diaChegadaEsperado: 8, historico: hist([312.1, 298.44, 305.9, 321.07, 318.6, 334.18]) },
  { id: "f3", nome: "Vivo Empresas", razaoSocial: "Telefônica Brasil S.A.", cnpj: "02558157000199", categoria: "Internet e telefone", frequencia: "mensal", dominio: "vivo.com.br", diaChegadaEsperado: 3, historico: hist([289.9, 289.9, 289.9, 289.9, 319.9, 319.9]) },
  { id: "f4", nome: "Imobiliária Araújo", razaoSocial: "Araújo Administração de Imóveis Ltda", cnpj: "12874563000199", categoria: "Aluguel", frequencia: "mensal", dominio: "araujoimoveis.com.br", diaChegadaEsperado: 1, historico: hist([6800, 6800, 6800, 6800, 6800, 7140]) },
  { id: "f5", nome: "Contábil Ribeiro", razaoSocial: "Ribeiro Assessoria Contábil S/S", cnpj: "19283746000199", categoria: "Contabilidade", frequencia: "mensal", dominio: "contabilribeiro.com.br", diaChegadaEsperado: 2, historico: hist([890, 890, 890, 890, 890, 890]) },
  { id: "f6", nome: "Distribuidora Gelada", razaoSocial: "Gelada Distribuidora de Bebidas Ltda", cnpj: "27465839000199", categoria: "Mercadorias", frequencia: "semanal", dominio: "geladadistribuidora.com.br", historico: hist([4120.5, 3980.2, 4410.75, 4632.1, 4288.9, 5102.4]) },
  { id: "f7", nome: "EmbalaSul", razaoSocial: "EmbalaSul Indústria de Embalagens Ltda", cnpj: "08374615000199", categoria: "Embalagens", frequencia: "quinzenal", dominio: "embalasul.ind.br", historico: hist([1540, 1388.6, 1620.3, 1702.85, 1655, 1810.4]) },
  { id: "f8", nome: "Receita Federal — DAS", razaoSocial: "Simples Nacional — Documento de Arrecadação", cnpj: "00394460005899", categoria: "Impostos", frequencia: "mensal", dominio: "receita.fazenda.gov.br", diaChegadaEsperado: 10, historico: hist([2310.44, 2198.7, 2455.12, 2502.9, 2389.61, 2611.03]) },
  { id: "f9", nome: "Moinho Santa Clara", razaoSocial: "Moinho Santa Clara Farinhas S.A.", cnpj: "51928374000199", categoria: "Mercadorias", frequencia: "quinzenal", dominio: "moinhosantaclara.com.br", historico: hist([3890, 3760, 4020, 4150, 4380, 4625]) },
  { id: "f10", nome: "Laticínios Serra Azul", razaoSocial: "Serra Azul Laticínios Ltda", cnpj: "63829104000199", categoria: "Mercadorias", frequencia: "semanal", dominio: "serraazul.com.br", historico: hist([2240, 2310, 2180, 2405, 2290, 2510]) },
  { id: "f11", nome: "Ultragaz", razaoSocial: "Companhia Ultragaz S.A.", cnpj: "61602199000199", categoria: "Gás", frequencia: "mensal", dominio: "ultragaz.com.br", diaChegadaEsperado: 12, historico: hist([620, 640, 655, 690, 702, 748]) },
  { id: "f12", nome: "Stone Pagamentos", razaoSocial: "Stone Instituição de Pagamento S.A.", cnpj: "16501555000199", categoria: "Taxas e tarifas", frequencia: "mensal", dominio: "stone.com.br", diaChegadaEsperado: 4, historico: hist([129.9, 129.9, 129.9, 129.9, 129.9, 129.9]) },
  { id: "f13", nome: "Limpa Já Higienização", razaoSocial: "Limpa Já Serviços de Higienização ME", cnpj: "29384756000199", categoria: "Manutenção", frequencia: "avulso", dominio: "limpaja.com.br", historico: hist([0, 480, 0, 0, 520, 0]) },
  { id: "f14", nome: "Unimed Campinas", razaoSocial: "Unimed Campinas Cooperativa de Trabalho Médico", cnpj: "46124680000199", categoria: "Benefícios", frequencia: "mensal", dominio: "unimedcampinas.com.br", diaChegadaEsperado: 6, historico: hist([1840.6, 1840.6, 1840.6, 1840.6, 2075.3, 2075.3]) },
  { id: "f15", nome: "Gráfica Rápida Central", razaoSocial: "Central Gráfica e Comunicação Visual Ltda", cnpj: "38475610000199", categoria: "Marketing", frequencia: "avulso", dominio: "graficacentral.com.br", historico: hist([0, 0, 350, 0, 0, 0]) },
  { id: "f16", nome: "Hortifruti Bom Preço", razaoSocial: "Bom Preço Comércio de Hortifrutigranjeiros", cnpj: "42918375000199", categoria: "Mercadorias", frequencia: "semanal", dominio: "bompreco-hf.com.br", historico: hist([980, 1040, 1120, 1065, 1150, 1210]) },
];

const BANCOS = ["341", "237", "001", "033", "104", "756"];

function pixPara(nome: string, valor: number): string {
  const n = nome.toUpperCase().replace(/[^A-Z ]/g, "").slice(0, 25);
  const v = valor.toFixed(2);
  return `00020126580014BR.GOV.BCB.PIX0136${digitos(8)}-${digitos(4)}-${digitos(4)}-${digitos(4)}-${digitos(12)}5204000053039865406${v}5802BR59${String(n.length).padStart(2, "0")}${n}6008CAMPINAS62070503***6304${digitos(4)}`;
}

interface Semente {
  f: string;
  desc: string;
  valor: number;
  dia: number; // vencimento relativo a hoje
  canal: Conta["canal"];
  status: Conta["status"];
  conf?: Conta["confianca"];
  baixos?: string[];
  pix?: boolean;
  semBoleto?: boolean;
  remetente?: string;
  assunto?: string;
  captHorasAtras?: number;
  cc?: string;
  dupDe?: string;
  pagaDia?: number;
}

const sementes: Semente[] = [
  // Caixa de entrada (revisão)
  { f: "f1", desc: "Energia elétrica — ref. mês corrente", valor: 1487.32, dia: 6, canal: "email", status: "revisao", conf: "alta", remetente: "faturas@cpfl.com.br", assunto: "Sua conta de energia chegou — UC 4002871", captHorasAtras: 2 },
  { f: "f1", desc: "Energia elétrica — ref. mês corrente", valor: 1487.32, dia: 6, canal: "whatsapp", status: "revisao", conf: "media", remetente: "+55 19 99812-4410 (Marcos, gerente)", assunto: "“segue a conta de luz pra pagar”", captHorasAtras: 1, dupDe: "c1" },
  { f: "f6", desc: "Pedido 88213 — cervejas e refrigerantes", valor: 5102.4, dia: 3, canal: "whatsapp", status: "revisao", conf: "media", baixos: ["vencimento"], remetente: "+55 19 3241-7788 (Gelada Distribuidora)", assunto: "“Boa tarde! Boleto do pedido 88213 em anexo”", captHorasAtras: 5 },
  { f: "f13", desc: "Higienização de coifas e exaustores", valor: 520, dia: 9, canal: "telegram", status: "revisao", conf: "baixa", baixos: ["valor", "cnpj", "linhaDigitavel"], remetente: "@limpaja_servicos", assunto: "Foto do boleto (imagem com reflexo)", captHorasAtras: 7 },
  { f: "f8", desc: "DAS Simples Nacional — competência anterior", valor: 2611.03, dia: 19, canal: "email", status: "revisao", conf: "alta", remetente: "contato@contabilribeiro.com.br", assunto: "DAS competência — Padaria Pão de Ouro", captHorasAtras: 22 },
  { f: "f15", desc: "Cardápios plastificados (200 un.)", valor: 380, dia: 4, canal: "upload", status: "revisao", conf: "media", baixos: ["categoria"], pix: true, semBoleto: true, remetente: "Upload por João Vitor", assunto: "orcamento_grafica_cardapio.pdf", captHorasAtras: 26 },
  { f: "f16", desc: "Hortifruti semanal", valor: 1210, dia: 2, canal: "whatsapp", status: "revisao", conf: "alta", pix: true, semBoleto: true, remetente: "+55 19 98877-1203 (Bom Preço)", assunto: "“Pix copia e cola da semana 👇”", captHorasAtras: 3 },
  // Vencidas
  { f: "f11", desc: "Recarga de gás P45 (2 cilindros)", valor: 748, dia: -3, canal: "email", status: "pendente", conf: "alta", remetente: "cobranca@ultragaz.com.br", assunto: "Boleto Ultragaz — NF 552190" },
  { f: "f10", desc: "Laticínios — entrega de segunda", valor: 2510, dia: -1, canal: "whatsapp", status: "pendente", conf: "alta", remetente: "+55 35 3712-0099 (Serra Azul)", assunto: "“segue boleto da entrega”" },
  // A vencer
  { f: "f4", desc: "Aluguel do ponto comercial", valor: 7140, dia: 4, canal: "email", status: "pendente", conf: "alta", remetente: "boletos@araujoimoveis.com.br", assunto: "Boleto de aluguel — Rua Barão de Jaguara, 1120", cc: "Administrativo" },
  { f: "f5", desc: "Honorários contábeis", valor: 890, dia: 5, canal: "email", status: "agendada", conf: "alta", remetente: "financeiro@contabilribeiro.com.br", assunto: "Honorários — boleto", cc: "Administrativo" },
  { f: "f3", desc: "Internet fibra 500 Mb + 2 linhas", valor: 319.9, dia: 1, canal: "email", status: "pendente", conf: "alta", remetente: "nao-responda@vivo.com.br", assunto: "Sua fatura Vivo Empresas está disponível" },
  { f: "f9", desc: "Farinha de trigo tipo 1 — 40 sacos", valor: 4625, dia: 7, canal: "email", status: "pendente", conf: "alta", remetente: "financeiro@moinhosantaclara.com.br", assunto: "Duplicata 30/60 — 1ª parcela", cc: "Produção" },
  { f: "f7", desc: "Sacos kraft e caixas de bolo", valor: 1810.4, dia: 0, canal: "upload", status: "pendente", conf: "alta", remetente: "Upload por Ana (caixa)", assunto: "boleto_embalasul_nf3381.pdf", cc: "Produção" },
  { f: "f14", desc: "Plano de saúde — 6 colaboradores", valor: 2075.3, dia: 11, canal: "email", status: "pendente", conf: "alta", remetente: "boletos@unimedcampinas.com.br", assunto: "Fatura Unimed — contrato 77812", cc: "Pessoal" },
  { f: "f6", desc: "Pedido 88102 — águas e sucos", valor: 1388.75, dia: 2, canal: "whatsapp", status: "agendada", conf: "alta", pix: true, remetente: "+55 19 3241-7788 (Gelada Distribuidora)", assunto: "“Pix do pedido 88102”" },
  { f: "f12", desc: "Aluguel de maquininhas (3)", valor: 129.9, dia: 13, canal: "email", status: "pendente", conf: "alta", remetente: "faturas@stone.com.br", assunto: "Sua fatura Stone" },
  { f: "f16", desc: "Hortifruti — semana anterior", valor: 1150, dia: 9, canal: "telegram", status: "pendente", conf: "alta", pix: true, semBoleto: true, remetente: "@bompreco_hf_bot", assunto: "Cobrança PIX semanal" },
  { f: "f10", desc: "Laticínios — entrega de quinta", valor: 2290, dia: 15, canal: "whatsapp", status: "pendente", conf: "alta", remetente: "+55 35 3712-0099 (Serra Azul)", assunto: "“boleto entrega quinta”" },
  { f: "f9", desc: "Farinha de trigo — 2ª parcela", valor: 4625, dia: 22, canal: "email", status: "pendente", conf: "alta", remetente: "financeiro@moinhosantaclara.com.br", assunto: "Duplicata 30/60 — 2ª parcela", cc: "Produção" },
  { f: "f7", desc: "Bandejas de isopor e filme PVC", valor: 1655, dia: 17, canal: "email", status: "pendente", conf: "alta", remetente: "cobranca@embalasul.ind.br", assunto: "Boleto NF 3402", cc: "Produção" },
  { f: "f6", desc: "Pedido 88340 — cervejas especiais", valor: 3240.6, dia: 25, canal: "whatsapp", status: "pendente", conf: "alta", remetente: "+55 19 3241-7788 (Gelada Distribuidora)", assunto: "“segue boleto 88340”" },
  { f: "f2", desc: "Água e esgoto — ref. anterior", valor: 334.18, dia: 12, canal: "email", status: "agendada", conf: "alta", remetente: "conta@sabesp.com.br", assunto: "Conta Sabesp — RGI 0081723" },
  // Pagas
  { f: "f3", desc: "Internet fibra — mês anterior", valor: 319.9, dia: -29, canal: "email", status: "paga", conf: "alta", remetente: "nao-responda@vivo.com.br", assunto: "Sua fatura Vivo Empresas está disponível", pagaDia: -30 },
  { f: "f4", desc: "Aluguel — mês anterior", valor: 6800, dia: -26, canal: "email", status: "paga", conf: "alta", remetente: "boletos@araujoimoveis.com.br", assunto: "Boleto de aluguel", pagaDia: -27, cc: "Administrativo" },
  { f: "f8", desc: "DAS Simples Nacional", valor: 2389.61, dia: -12, canal: "email", status: "paga", conf: "alta", remetente: "contato@contabilribeiro.com.br", assunto: "DAS competência", pagaDia: -12 },
  { f: "f1", desc: "Energia elétrica — mês anterior", valor: 1402.55, dia: -24, canal: "email", status: "paga", conf: "alta", remetente: "faturas@cpfl.com.br", assunto: "Sua conta de energia chegou", pagaDia: -22 },
  { f: "f10", desc: "Laticínios — entrega", valor: 2405, dia: -8, canal: "whatsapp", status: "paga", conf: "alta", remetente: "+55 35 3712-0099 (Serra Azul)", assunto: "“boleto entrega”", pagaDia: -8 },
  { f: "f7", desc: "Caixas de pizza e sacos", valor: 1702.85, dia: -15, canal: "upload", status: "paga", conf: "alta", remetente: "Upload por Ana (caixa)", assunto: "boleto_embalasul_nf3299.pdf", pagaDia: -16, cc: "Produção" },
  { f: "f13", desc: "Dedetização trimestral", valor: 480, dia: -18, canal: "telegram", status: "paga", conf: "media", remetente: "@limpaja_servicos", assunto: "boleto dedetização", pagaDia: -17 },
];

const CENTROS = ["Loja", "Produção", "Administrativo", "Pessoal"];

function montar(): Conta[] {
  const hoje = hojeISO();
  const agora = new Date();
  return sementes.map((s, i) => {
    const id = `c${i + 1}`;
    const forn = fornecedores.find((f) => f.id === s.f);
    if (!forn) throw new Error(`Fornecedor desconhecido: ${s.f}`);
    const vencimento = addDias(hoje, s.dia);
    const capt = new Date(agora.getTime() - (s.captHorasAtras ?? 24 * (8 + (i % 6))) * 3600000);
    const captIso = `${toISO(capt)}T${String(capt.getHours()).padStart(2, "0")}:${String(capt.getMinutes()).padStart(2, "0")}`;
    let linhaDigitavel: string | undefined;
    if (!s.semBoleto) {
      // Duplicata reaproveita exatamente a linha do original.
      const original = s.dupDe ? montadas.find((c) => c.id === s.dupDe) : undefined;
      linhaDigitavel = original?.linhaDigitavel ?? gerarLinhaDigitavel((BANCOS[i % BANCOS.length] ?? "341"), digitos(25), vencimento, s.valor);
    }
    const eventos: Conta["eventos"] = [
      { tipo: "capturada", em: captIso, texto: `Capturada via ${({ email: "e-mail", whatsapp: "WhatsApp", telegram: "Telegram", upload: "upload manual" } as const)[s.canal]}` },
      { tipo: "extraida", em: captIso, texto: `Dados extraídos — confiança ${s.conf ?? "alta"}` },
    ];
    if (s.status !== "revisao") eventos.push({ tipo: "confirmada", em: captIso, texto: "Confirmada por João Vitor" });
    if (s.status === "agendada") eventos.push({ tipo: "agendada", em: captIso, texto: `PIX agendado para ${vencimento.split("-").reverse().join("/")}` });
    if (s.status === "paga" && s.pagaDia !== undefined) eventos.push({ tipo: "paga", em: `${addDias(hoje, s.pagaDia)}T10:12`, texto: "Marcada como paga" });
    const conta: Conta = {
      id,
      fornecedorId: s.f,
      empresaId: ["c21","c22"].includes(id) ? "e2" : ["c19","c20"].includes(id) ? "e3" : "e1",
      descricao: s.desc,
      categoria: forn.categoria,
      centroCusto: s.cc ?? (CENTROS[i % 2] ?? "Loja"),
      canal: s.canal,
      remetente: s.remetente ?? forn.dominio,
      assunto: s.assunto ?? s.desc,
      capturadaEm: captIso,
      valor: s.valor,
      vencimento,
      confianca: s.conf ?? "alta",
      camposBaixaConfianca: s.baixos ?? [],
      status: s.status,
      eventos,
    };
    if (linhaDigitavel) {
      conta.linhaDigitavel = linhaDigitavel;
      conta.codigoBarras = linhaParaCodigoBarras(linhaDigitavel);
    }
    if (s.pix) conta.pix = pixPara(forn.razaoSocial, s.valor);
    if (s.dupDe) conta.duplicataDe = s.dupDe;
    if (s.status === "paga" && s.pagaDia !== undefined) conta.pagaEm = addDias(hoje, s.pagaDia);
    if (s.status === "agendada") conta.agendadaPara = vencimento;
    montadas.push(conta);
    return conta;
  });
}
const montadas: Conta[] = [];
export const contasIniciais: Conta[] = montar();

export const canais: CanalInfo[] = [
  { id: "email", nome: "E-mail", detalhe: "financeiro@paodeouro.com.br · Gmail (OAuth)", conectado: true, ultimaSync: "há 4 min", capturadasMes: 58 },
  { id: "whatsapp", nome: "WhatsApp", detalhe: "Encaminhe para +55 19 99300-4521", conectado: true, ultimaSync: "há 12 min", capturadasMes: 31 },
  { id: "telegram", nome: "Telegram", detalhe: "@CenterPayContasBot", conectado: false, ultimaSync: "há 3 dias", capturadasMes: 6 },
  { id: "upload", nome: "Upload manual", detalhe: "PDF, JPG ou PNG até 10 MB", conectado: true, ultimaSync: "ontem, 17:40", capturadasMes: 9 },
];

export const regrasIniciais: RegraFiltro[] = [
  {
    id: "r1",
    juncao: "OU",
    acao: "capturar",
    ativa: true,
    condicoes: [
      { campo: "Assunto", operador: "contém", valor: "boleto, fatura, vencimento" },
      { campo: "Anexo", operador: "é PDF de remetente", valor: "@fornecedor.com.br" },
    ],
  },
  {
    id: "r2",
    juncao: "E",
    acao: "ignorar",
    ativa: true,
    condicoes: [
      { campo: "Remetente", operador: "termina com", valor: "@newsletter.com.br" },
      { campo: "Assunto", operador: "contém", valor: "promoção" },
    ],
  },
];

export const contasBancarias: ContaBancaria[] = [
  { id: "b1", banco: "Itaú Empresas", agencia: "0412", conta: "33.871-2", saldo: 28412.9 },
  { id: "b2", banco: "Sicoob", agencia: "3069", conta: "112.004-8", saldo: 9640.15 },
  { id: "b3", banco: "Inter PJ", agencia: "0001", conta: "4471023-1", saldo: 3120.44 },
];

/** Gastos mensais por categoria (últimos 6 meses) para o painel e relatórios. */
export const gastosMensais = ultimosMeses.map((mes, i) => {
  const porCat: Record<string, number> = {};
  for (const f of fornecedores) {
    const v = f.historico[i]?.valor ?? 0;
    const cat = ["Mercadorias", "Aluguel", "Impostos"].includes(f.categoria) ? f.categoria : "Outros";
    porCat[cat] = (porCat[cat] ?? 0) + v;
  }
  return { mes, mercadorias: porCat["Mercadorias"] ?? 0, aluguel: porCat["Aluguel"] ?? 0, impostos: porCat["Impostos"] ?? 0, outros: porCat["Outros"] ?? 0 };
});

export const pagamentosPontualidade = ultimosMeses.map((mes, i) => ({
  mes,
  emDia: [24, 27, 29, 31, 30, 34][i] ?? 0,
  atraso: [6, 5, 3, 2, 2, 1][i] ?? 0,
}));
