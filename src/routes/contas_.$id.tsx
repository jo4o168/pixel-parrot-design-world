import { createFileRoute } from '@tanstack/react-router';
import { AccountDetail } from '@/components/cp/AccountDetail';
import { pageHead } from '@/lib/page-head';
export const Route=createFileRoute('/contas_/$id')({head:()=>pageHead('Conferência da conta','Revise os dados extraídos do boleto, confira o documento e organize o pagamento.'),component:Page});
function Page(){const {id}=Route.useParams();return <AccountDetail id={id}/>;}
