import { streamText } from 'ai';
import { INSTRUKCJA, sprawdzZapytanie, trescUzytkownika } from '@/lib/asystent';

/**
 * The assistant: Claude through Vercel AI Gateway (on Vercel it authenticates
 * with OIDC; locally with AI_GATEWAY_API_KEY). The key never reaches the
 * browser. ASYSTENT_WLACZONY must be "true", so a deploy without the gateway
 * set up answers 503 instead of failing on every request.
 */
const MODEL = process.env.ASYSTENT_MODEL ?? 'anthropic/claude-sonnet-5.5';

// A small per-instance limit, so one open tab cannot run up the bill. Accounts add a per-day limit later.
const okno = new Map<string, number[]>();
const NA_GODZINE = 20;

function zaDuzo(ip: string) {
  const teraz = Date.now();
  const ostatnie = (okno.get(ip) ?? []).filter((t) => teraz - t < 3_600_000);
  ostatnie.push(teraz);
  okno.set(ip, ostatnie);
  return ostatnie.length > NA_GODZINE;
}

export async function POST(req: Request) {
  if (process.env.ASYSTENT_WLACZONY !== 'true') {
    return Response.json({ blad: 'Asystent nie jest jeszcze włączony na tej stronie.' }, { status: 503 });
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'lokalnie';
  if (zaDuzo(ip)) return Response.json({ blad: 'Za dużo pytań w tej godzinie. Spróbuj później.' }, { status: 429 });

  let dane: unknown;
  try {
    dane = await req.json();
  } catch {
    return Response.json({ blad: 'Nieczytelne zapytanie.' }, { status: 400 });
  }
  const s = sprawdzZapytanie(dane);
  if (!s.ok) return Response.json({ blad: s.blad }, { status: 400 });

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
