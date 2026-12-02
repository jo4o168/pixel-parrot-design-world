import { gastosMensais } from '@/data/mock';
import { fmtBRL, fmtBRLInt } from '@/lib/format';
import type { CSSProperties } from 'react';
const cats = [{key:'mercadorias',nome:'Mercadorias',cls:'bg-primary'},{key:'aluguel',nome:'Aluguel',cls:'bg-chart-2'},{key:'impostos',nome:'Impostos',cls:'bg-chart-4'},{key:'outros',nome:'Outros',cls:'bg-chart-5'}] as const;
export function SpendChart() {
 const max = Math.max(...gastosMensais.map(g=>g.mercadorias+g.aluguel+g.impostos+g.outros));
 return <><div className="flex h-[188px] items-end gap-4 border-b border-border px-4 pt-3 sm:gap-7">{gastosMensais.map(g=> <div key={g.mes} className="flex h-full min-w-0 flex-1 flex-col justify-end"><div className="mb-1 text-center num text-[10px] text-muted-foreground">{fmtBRLInt(g.mercadorias+g.aluguel+g.impostos+g.outros).replace('R$ ','')}</div><div className="mx-auto flex w-full max-w-10 flex-col-reverse">{cats.map(cat=><div key={cat.key} title={`${g.mes} · ${cat.nome}: ${fmtBRL(g[cat.key])}`} className={`week-bar ${cat.cls}`} style={{'--bar-height':`${g[cat.key]/max*136}px`} as CSSProperties}/>)}</div></div>)}</div><div className="flex gap-4 px-4 sm:gap-7">{gastosMensais.map(g=><span key={g.mes} className="num min-w-0 flex-1 py-2 text-center text-[10px] text-muted-foreground">{g.mes}</span>)}</div><div className="flex flex-wrap justify-center gap-x-4 gap-y-1 py-3">{cats.map(cat=><span key={cat.key} className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><span className={`h-2 w-2 ${cat.cls}`}/>{cat.nome}</span>)}</div></>;
}
