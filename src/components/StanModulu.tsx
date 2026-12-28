'use client';

import { kluczLekcji, usePostep } from '@/lib/postep';

/** On a module's card: a dot per lesson, filled when finished, and the count in words. */
export function StanModulu({ slug, lekcje }: { slug: string; lekcje: string[] }) {
  const { postep } = usePostep();
  const gotowe = lekcje.map((l) => Boolean(postep?.[kluczLekcji(slug, l)]));
  const ile = gotowe.filter(Boolean).length;
  const zaliczony = ile === lekcje.length;
  return (
    <span className="stan-modulu" data-zaliczony={zaliczony ? '' : undefined}>
      <span className="stan-modulu__kropki" aria-hidden="true">
        {lekcje.map((l, i) => (
          <span key={l} data-gotowa={gotowe[i] ? '' : undefined} />
        ))}
      </span>
      {/* Until the browser's copy is read the count is unknown: its place is kept, empty. */}
      <span>{postep === null ? '\u00a0' : zaliczony ? '✓ Zaliczony' : `${ile} z ${lekcje.length} lekcji`}</span>
    </span>
  );
}
