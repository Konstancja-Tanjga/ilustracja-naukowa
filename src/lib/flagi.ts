/**
 * Whether accounts are on: the flag, with Supabase and Google configured.
 * No directive, so server pages and client components read the same answer
 * (the values are public and inlined at build).
 */
export const KONTA_WLACZONE =
  process.env.NEXT_PUBLIC_ACCOUNTS_ENABLED === 'true' &&
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  );
