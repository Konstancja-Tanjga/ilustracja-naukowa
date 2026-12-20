import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ButtonLink } from '@/components/ButtonLink';
import { Markdown } from '@/components/Markdown';
import { PostepModulu } from '@/components/PostepModulu';
import { Roslina } from '@/components/Roslina';
import { gotoweModuly, przegladModulu, znajdzMistrza, znajdzModul } from '@/lib/content';
import { nazwaRosliny } from '@/lib/rosliny';

export const dynamicParams = false;

export function generateStaticParams() {
  return gotoweModuly.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<'/moduly/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const m = znajdzModul(slug);
  return { title: m ? `${m.id} ${m.tytul}` : undefined, description: m?.krotko };
}

export default async function ModulPage({ params }: PageProps<'/moduly/[slug]'>) {
  const { slug } = await params;
  const modul = znajdzModul(slug);
  if (!modul) notFound();
  const { zajawka, md } = await przegladModulu(slug);
  const patron = znajdzMistrza(modul.patron);

  return (
    <div className="page modul">
      <header className="modul__otwarcie">
        <div className="modul__tekst">
          <p className="modul__id">Moduł {modul.id}</p>
          <h1 className="modul__tytul">{modul.tytul}</h1>
          {zajawka && <p className="modul__zajawka">{zajawka}</p>}
          <dl className="modul__fakty">
            <div>
              <dt>Lekcje</dt>
              <dd>{modul.lekcje.length}</dd>
            </div>
            <div>
              <dt>Praca modułu</dt>
              <dd>{modul.praca}</dd>
            </div>
            {patron && (
              <div>
                <dt>Patron</dt>
                <dd>
                  <Link href={`/mistrzowie#${patron.id}`}>{patron.imie}</Link>
                </dd>
              </div>
            )}
          </dl>
          <ButtonLink href={`/moduly/${slug}/${modul.lekcje[0].slug}`}>Zacznij od lekcji 1</ButtonLink>
        </div>
        <figure className="modul__roslina">
          <Roslina id={modul.roslina} kwitnie />
          <figcaption>Za ten moduł w zielniku zakwitnie: {nazwaRosliny(modul.roslina)}.</figcaption>
        </figure>
      </header>
      <PostepModulu slug={slug} lekcje={modul.lekcje} />
      <Markdown source={md} baseDir={`moduly/${slug}`} />
    </div>
  );
}
