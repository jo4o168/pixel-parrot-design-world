import { Link } from '@tanstack/react-router';
import { Check, Copy, ArrowUpRight } from 'lucide-react';
import type { Conta } from '@/data/types';
import { getFornecedor, statusExibicao, acoes } from '@/data/store';
import { fmtBRL, fmtDataCurta, fmtData, diffDias, hojeISO } from '@/lib/format';
import { CanalTag, StatusBadge, copiar, Vazio } from './bits';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
export function AccountTable({contas, rapida = false}: {contas: Conta[]; rapida?: boolean}) {
 if(!contas.length) return <Vazio titulo="Nenhuma conta por aqui." texto="Tente ajustar os filtros."/>;
 return <div className="overflow-x-auto"><table className="cp-table"><thead><tr><th className="num">Vencimento</th><th>Fornecedor / descrição</th>{!rapida && <><th>Categoria</th><th>Origem</th></>}<th className="num">Valor</th><th>Status</th><th className="text-right">{rapida ? 'Ações' : ''}</th></tr></thead><tbody>{contas.map(c => <tr key={c.id}>
 <td className="num"><span className={c.vencimento < hojeISO() && c.status !== 'paga' ? 'text-destructive' : ''}>{fmtData(c.vencimento)}</span>{rapida && <div className="mt-1 text-[10px] text-muted-foreground">{diffDias(c.vencimento,hojeISO()) === 0 ? 'HOJE' : `em ${diffDias(c.vencimento,hojeISO())} dias`}</div>}</td>
 <td className="min-w-[180px]"><Link to="/contas/$id" params={{id:c.id}} className="font-medium hover:text-primary">{getFornecedor(c.fornecedorId)?.nome}</Link><div className="mt-0.5 max-w-[240px] truncate text-xs text-muted-foreground">{c.descricao}</div></td>
 {!rapida && <><td className="whitespace-nowrap text-muted-foreground">{c.categoria}</td><td><CanalTag canal={c.canal}/></td></>}
 <td className="num font-medium">{fmtBRL(c.valor)}</td><td><StatusBadge status={statusExibicao(c)}/></td>
 <td><div className="flex justify-end gap-1">{rapida ? <><Button variant="ghost" size="icon" className="h-7 w-7" title={c.pix ? 'Copiar PIX' : 'Copiar linha digitável'} aria-label={`Copiar ${getFornecedor(c.fornecedorId)?.nome}`} onClick={() => copiar(c.pix ?? c.linhaDigitavel ?? '',c.pix ? 'PIX copiado' : 'Linha digitável copiada')}><Copy/></Button><Button variant="ghost" size="icon" className="h-7 w-7" title="Marcar como paga" aria-label={`Pagar ${getFornecedor(c.fornecedorId)?.nome}`} onClick={() => {acoes.marcarPaga(c.id); toast('Conta marcada como paga');}}><Check className="text-primary"/></Button></> : <Button asChild variant="ghost" size="icon" className="h-7 w-7"><Link to="/contas/$id" params={{id:c.id}} title="Abrir conta" aria-label={`Abrir ${getFornecedor(c.fornecedorId)?.nome}`}><ArrowUpRight/></Link></Button>}</div></td>
 </tr>)}</tbody></table></div>;
}
export function TableSkeleton() { return <div className="space-y-3 p-5" aria-label="Carregando contas">{[1,2,3,4,5].map(i=><div key={i} className="h-9 animate-pulse rounded-sm bg-muted"/>)}</div>; }
