import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { KontoView } from '@/components/KontoView';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { KONTA_WLACZONE } from '@/lib/flagi';

// Personal: my account; nothing for a search engine.
export const metadata: Metadata = { title: 'Konto', robots: { index: false } };

export default function KontoPage() {
  // Accounts ship behind a flag; with it off, or with Supabase or Google not
  // configured, the page does not exist.
  if (!KONTA_WLACZONE) notFound();
  return (
    <div className="page">
      <NaglowekStrony tytul="Konto" lead="Ten sam postęp i te same prace na telefonie i komputerze. Bez konta kurs też działa." />
      <KontoView />
    </div>
  );
}
