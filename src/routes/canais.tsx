import { createFileRoute } from '@tanstack/react-router';
import { ChannelsPage } from '@/components/cp/ChannelsPage';
import { pageHead } from '@/lib/page-head';
export const Route=createFileRoute('/canais')({head:()=>pageHead('Canais','E-mail, WhatsApp, Telegram e upload manual: suas fontes de captura e regras de filtro.'),component:ChannelsPage});
