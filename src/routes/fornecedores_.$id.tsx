import { createFileRoute } from '@tanstack/react-router';
import { SupplierDetail } from '@/components/cp/SuppliersPage';
import { pageHead } from '@/lib/page-head';
export const Route=createFileRoute('/fornecedores_/$id')({head:()=>pageHead('Histórico do fornecedor','Confira os pagamentos e a evolução de preços do fornecedor.'),component:Page});
function Page(){const {id}=Route.useParams();return <SupplierDetail id={id}/>;}
