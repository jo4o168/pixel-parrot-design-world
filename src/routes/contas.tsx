import { createFileRoute } from '@tanstack/react-router';
import { AccountsPage } from '@/components/cp/AccountsPage';
import { pageHead } from '@/lib/page-head';
import type { FiltrosContas } from '@/data/filters';
export const Route=createFileRoute('/contas')({validateSearch:(s:Record<string,unknown>):FiltrosContas=>{const result:FiltrosContas={};for(const key of ['aba','q','categoria','fornecedor','inicio','fim','min','max','grupo'] as const){const value=s[key];if(typeof value==='string') result[key]=value;}return result;},head:()=>pageHead('Contas','Todas as contas a pagar, vencidas e pagas, organizadas por fornecedor e vencimento.'),component:Page});
function Page(){const filtros=Route.useSearch();const nav=Route.useNavigate();return <AccountsPage filtros={filtros} onFilter={changes=>void nav({search:prev=>({...prev,...changes})})}/>;}
