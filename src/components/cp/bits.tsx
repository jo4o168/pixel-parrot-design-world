import { Mail, MessageCircle, Send, Upload, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import type { Canal, Confianca, StatusExibicao } from "@/data/types";
import { cn } from "@/lib/utils";

export const CANAL_NOME: Record<Canal, string> = { email: "E-mail", whatsapp: "WhatsApp", telegram: "Telegram", upload: "Upload" };
const CANAL_ICON = { email: Mail, whatsapp: MessageCircle, telegram: Send, upload: Upload } as const;

export function CanalIcon({ canal, className = "h-3.5 w-3.5" }: { canal: Canal; className?: string }) {
  const I = CANAL_ICON[canal];
  return <I className={className} strokeWidth={1.5} aria-label={CANAL_NOME[canal]} />;
}

export function CanalTag({ canal }: { canal: Canal }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <CanalIcon canal={canal} />
      {CANAL_NOME[canal]}
    </span>
  );
}

const STATUS: Record<StatusExibicao, { label: string; cls: string }> = {
  revisao: { label: "Em revisão", cls: "border-border-strong text-muted-foreground" },
  a_vencer: { label: "A vencer", cls: "border-border-strong text-foreground" },
  vence_breve: { label: "Vence em breve", cls: "border-warning/50 bg-warning-soft text-warning" },
  vencida: { label: "Vencida", cls: "border-destructive/50 bg-destructive-soft text-destructive" },
  agendada: { label: "Agendada", cls: "border-primary/40 text-primary" },
  paga: { label: "Paga", cls: "border-primary bg-primary text-primary-foreground" },
};

export function StatusBadge({ status }: { status: StatusExibicao }) {
  const s = STATUS[status];
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-sm border px-1.5 py-px text-[11px] font-medium uppercase tracking-wide", s.cls)}>
      {s.label}
    </span>
  );
}

export const statusCor = (s: StatusExibicao) =>
  s === "vencida" ? "bg-destructive" : s === "vence_breve" ? "bg-warning" : s === "paga" || s === "agendada" ? "bg-primary" : "bg-foreground/70";

const CONF: Record<Confianca, { label: string; n: number; cls: string }> = {
  alta: { label: "Alta", n: 3, cls: "bg-primary" },
  media: { label: "Média", n: 2, cls: "bg-warning" },
  baixa: { label: "Baixa", n: 1, cls: "bg-destructive" },
};

export function Confianca({ nivel }: { nivel: Confianca }) {
  const c = CONF[nivel];
  return (
    <span className="inline-flex items-center gap-1.5" title={`Confiança da extração: ${c.label}`}>
      <span className="flex gap-0.5">
        {[1, 2, 3].map((i) => (
          <span key={i} className={cn("h-2.5 w-1.5 rounded-[1px]", i <= c.n ? c.cls : "bg-border")} />
        ))}
      </span>
      <span className="text-xs text-muted-foreground">{c.label}</span>
    </span>
  );
}

export function copiar(texto: string, msg: string) {
  void navigator.clipboard?.writeText(texto).catch(() => undefined);
  toast(msg, { icon: <Check className="h-4 w-4 text-primary" strokeWidth={1.5} /> });
}

export function CopyBtn({ texto, msg, label, className }: { texto: string; msg: string; label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => copiar(texto, msg)}
      className={cn("inline-flex items-center gap-1.5 rounded-sm border border-border bg-card px-2 py-1 text-xs hover:border-border-strong hover:bg-muted", className)}
    >
      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
      {label}
    </button>
  );
}

export function PaidStamp({ className, data }: { className?: string; data?: string }) {
  return (
    <div
      aria-label="Pago"
      className={cn(
        "animate-stamp pointer-events-none select-none rounded-[4px] border-[3px] border-primary px-4 py-1.5 text-center text-primary paper-grain",
        className,
      )}
      style={{ mixBlendMode: "multiply" }}
    >
      <div className="font-serif text-3xl font-bold tracking-[0.2em] leading-none">PAGO</div>
      {data && <div className="num mt-1 border-t border-primary/60 pt-0.5 text-[10px] tracking-widest">{data}</div>}
    </div>
  );
}

export function PageHeader({ titulo, sub, children }: { titulo: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
      <div className="min-w-0">
        <h1 className="font-serif text-[28px] font-medium leading-tight tracking-tight">{titulo}</h1>
        {sub && <p className="mt-0.5 text-sm text-muted-foreground">{sub}</p>}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">{children}</div>
    </div>
  );
}

export function Painel({ titulo, acao, children, className }: { titulo?: string; acao?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-md border border-border bg-card", className)}>
      {titulo && (
        <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">{titulo}</h2>
          {acao}
        </header>
      )}
      {children}
    </section>
  );
}

export function Vazio({ titulo, texto }: { titulo: string; texto?: string }) {
  return (
    <div className="px-6 py-10 text-center">
      <p className="font-serif text-lg">{titulo}</p>
      {texto && <p className="mt-1 text-sm text-muted-foreground">{texto}</p>}
    </div>
  );
}
