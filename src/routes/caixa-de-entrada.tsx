import { createFileRoute } from '@tanstack/react-router';
import { InboxPage } from '@/components/cp/InboxPage';
import { pageHead } from '@/lib/page-head';
interface InboxSearch {canal?:string;confianca?:string}
export const Route=createFileRoute('/caixa-de-entrada')({validateSearch:(s:Record<string,unknown>):InboxSearch=>({...(typeof s['canal']==='string'?{canal:s['canal']}:{}),...(typeof s['confianca']==='string'?{confianca:s['confianca']}:{})}),head:()=>pageHead('Caixa de entrada','Confira boletos e cobranças capturados nos seus canais.'),component:Page});
function Page(){const s=Route.useSearch();const nav=Route.useNavigate();return <InboxPage canal={s.canal??''} confianca={s.confianca??''} onFilter={(key,value)=>void nav({search:prev=>({...prev,[key]:value})})}/>;}
