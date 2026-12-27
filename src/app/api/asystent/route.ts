import { createClient } from '@supabase/supabase-js';
import { streamText } from 'ai';
import { INSTRUKCJA, sprawdzZapytanie, trescUzytkownika } from '@/lib/asystent';
import { asystentWlaczony } from '@/lib/asystentWlaczony';

/**
 * The assistant: Claude through Vercel AI Gateway (on Vercel it authenticates
 * with OIDC; locally with AI_GATEWAY_API_KEY). The key never reaches the
 * browser. Every answer costs money and the page is public, so only people
 * signed in may ask: the browser sends its Supabase access token, and
 * `zuzyj_pytanie()` checks it and takes one question from the day's allowance
 * (10 per account, 100 for the whole course). Anything short of a clear "ok"
 * from it means no answer.
 */
const MODEL = process.env.ASYSTENT_MODEL ?? 'anthropic/claude-sonnet-5.5';

const odmowa = (blad: string, status: number) => Response.json({ blad }, { status });

export async function POST(req: Request) {
  if (!asystentWlaczony) return odmowa('Asystent nie jest jeszcze włączony na tej stronie.', 503);
  const token = /^Bearer (\S+)$/.exec(req.headers.get('authorization') ?? '')?.[1];
  if (!token) return odmowa('Zaloguj się, żeby zapytać asystenta.', 401);

  let dane: unknown;
  try {
    dane = await req.json();
  } catch {
    return odmowa('Nieczytelne zapytanie.', 400);
  }
  const s = sprawdzZapytanie(dane);
  if (!s.ok) return odmowa(s.blad, 400);

  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: zgoda, error, status } = await sb.rpc('zuzyj_pytanie');
  if (error) {
    if (status === 401 || status === 403) return odmowa('Sesja wygasła. Zaloguj się ponownie.', 401);
    console.error('[asystent] checking the allowance failed', error);
    return odmowa('Nie udało się sprawdzić konta. Spróbuj za chwilę.', 503);
  }
  if (zgoda === 'limit-konta') return odmowa('Dziś to już 10 pytań. Wróć jutro.', 429);
  if (zgoda !== 'ok') return odmowa('Asystent odpowiedział dziś na wszystkie pytania. Wróć jutro.', 429);

  const wynik = streamText({
    model: MODEL,
    system: INSTRUKCJA,
    maxOutputTokens: 900,
    messages: [
      {
        role: 'user',
        content: [
          ...(s.z.obraz ? [{ type: 'file' as const, mediaType: 'image', data: s.z.obraz }] : []),
          { type: 'text' as const, text: trescUzytkownika(s.z) },
        ],
      },
    ],
  });
  return wynik.toTextStreamResponse();
}
