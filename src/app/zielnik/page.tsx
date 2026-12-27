import type { Metadata } from 'next';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { ZielnikView } from '@/components/ZielnikView';
import { asystentWlaczony, gotoweModuly, moduly } from '@/lib/content';

export const metadata: Metadata = { title: 'Zielnik', description: 'Rośliny, odznaki i seria tygodni: mój postęp w kursie.' };

export default function ZielnikPage() {
  return (
    <div className="page zielnik">
      <NaglowekStrony
        tytul="Mój zielnik"
        lead="Każdy zaliczony moduł dodaje roślinę. Odznaka techniki wymaga jeszcze pracy z tego modułu w Moich pracach."
      />
      <ZielnikView
        asystent={asystentWlaczony}
        moduly={moduly.map((m) => ({
          slug: m.slug,
          id: m.id,
          tytul: m.tytul,
          roslina: m.roslina,
          odznaka: m.odznaka,
          gotowy: m.gotowy,
          lekcje: gotoweModuly.find((g) => g.slug === m.slug)?.lekcje.map((l) => l.slug) ?? [],
        }))}
      />
    </div>
  );
}
