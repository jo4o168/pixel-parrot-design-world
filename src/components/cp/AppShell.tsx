import { Link, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, Inbox, FileText, Building2, Radio, CalendarClock, BarChart3, Settings, Search, ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "./Logo";
import { acoes, empresas, useContas, useEmpresaId } from "@/data/store";

const NAV = [
  { to: "/", label: "Painel", icon: LayoutDashboard, mobile: true },
  { to: "/caixa-de-entrada", label: "Caixa de entrada", icon: Inbox, mobile: true, contador: true },
  { to: "/contas", label: "Contas", icon: FileText, mobile: true },
  { to: "/fornecedores", label: "Fornecedores", icon: Building2, mobile: false },
  { to: "/canais", label: "Canais", icon: Radio, mobile: true },
  { to: "/agendamentos", label: "Agendamentos PIX", icon: CalendarClock, mobile: true },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3, mobile: false },
  { to: "/configuracoes", label: "Configurações", icon: Settings, mobile: false },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const contas = useContas();
  const empresaId = useEmpresaId();
  const pendentes = contas.filter((c) => c.status === "revisao").length;
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[216px] flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="flex h-14 items-center px-4">
          <Link to="/" aria-label="CenterPay — Painel">
            <Logo />
          </Link>
        </div>
        <div className="mx-4 dash-sep" />
        <nav className="flex-1 space-y-px px-2 py-3">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="group flex items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-[13.5px] text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground data-[status=active]:bg-card data-[status=active]:font-medium data-[status=active]:text-foreground data-[status=active]:shadow-[inset_2px_0_0_var(--primary)]"
            >
              <n.icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span className="flex-1 truncate">{n.label}</span>
              {"contador" in n && pendentes > 0 && (
                <span className="num rounded-sm bg-foreground px-1.5 text-[11px] leading-[18px] text-background">{pendentes}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="mx-4 dash-sep" />
        <div className="px-4 py-3 text-[11px] leading-relaxed text-muted-foreground">
          Ambiente de demonstração
          <br />
          <span className="num">v0.1 · dados fictícios</span>
        </div>
      </aside>

      <div className="md:pl-[216px]">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-sm">
          <div className="flex h-14 items-center gap-3 px-4 md:px-6">
            <span className="md:hidden">
              <Logo />
            </span>
            <label className="relative hidden sm:block">
              <span className="sr-only">Empresa</span>
              <select
                value={empresaId}
                onChange={(e) => acoes.setEmpresa(e.target.value)}
                className="h-8 appearance-none rounded-sm border border-border bg-card py-0 pl-2.5 pr-8 text-[13px] font-medium outline-hidden focus:border-primary"
              >
                {empresas.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nome}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
            </label>
            <form
              className="relative ml-auto w-full max-w-md"
              onSubmit={(e) => {
                e.preventDefault();
                void navigate({ to: "/contas", search: { aba: "todas", q } });
              }}
            >
              <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar fornecedor, valor ou linha digitável"
                aria-label="Busca global"
                className="h-8 w-full rounded-sm border border-border bg-card pl-8 pr-3 text-[13px] outline-hidden placeholder:text-muted-foreground focus:border-primary"
              />
            </form>
            <Link to="/login" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-strong bg-card font-serif text-[13px]" title="João Vitor — sair">
              JV
            </Link>
          </div>
        </header>
        <main className="px-4 pb-24 pt-5 md:px-6 md:pb-10">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-sidebar md:hidden">
        {NAV.filter((n) => n.mobile).map((n) => (
          <Link
            key={n.to}
            to={n.to}
            activeOptions={{ exact: n.to === "/" }}
            className="relative flex flex-col items-center gap-0.5 py-2 text-[10.5px] text-muted-foreground data-[status=active]:text-primary"
          >
            <n.icon className="h-5 w-5" strokeWidth={1.5} />
            <span className="truncate">{n.label.split(" ")[0]}</span>
            {"contador" in n && pendentes > 0 && (
              <span className="num absolute right-[22%] top-1 rounded-sm bg-foreground px-1 text-[10px] leading-4 text-background">{pendentes}</span>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
}
