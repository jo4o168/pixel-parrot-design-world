import { createFileRoute } from '@tanstack/react-router';
import { SuppliersPage } from '@/components/cp/SuppliersPage';
import { pageHead } from '@/lib/page-head';
export const Route=createFileRoute('/fornecedores')({head:()=>pageHead('Fornecedores','Histórico, frequência e próximos vencimentos dos fornecedores da empresa.'),component:SuppliersPage});
