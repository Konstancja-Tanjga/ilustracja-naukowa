import 'server-only';
import { KONTA_WLACZONE } from './flagi';

/**
 * Whether the assistant answers on this deploy. It answers only people signed
 * in, within a daily allowance (`zuzyj_pytanie()` in the database), so without
 * accounts it stays off whatever its own switch says. Pages read this when
 * they are built, so turning it on takes a new deploy; until then they say it
 * is not on yet.
 */
export const asystentWlaczony = process.env.ASYSTENT_WLACZONY === 'true' && KONTA_WLACZONE;
