import { createFileRoute } from '@tanstack/react-router';
import { SchedulesPage } from '@/components/cp/SchedulesPage';
import { pageHead } from '@/lib/page-head';
export const Route=createFileRoute('/agendamentos')({head:()=>pageHead('Agendamentos PIX','Calendário de pagamentos PIX e agendamentos demonstrativos.'),component:SchedulesPage});
