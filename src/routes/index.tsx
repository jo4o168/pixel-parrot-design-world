import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/cp/Dashboard';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/')({head:()=>pageHead('Painel','Seu painel de contas a pagar: vencimentos, revisão e gastos da empresa.'),component:Dashboard});
