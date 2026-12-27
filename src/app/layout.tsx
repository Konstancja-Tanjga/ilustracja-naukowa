import type { Metadata, Viewport } from 'next';
import { Brygada_1918, Poltawski_Nowy } from 'next/font/google';
import '@bighat/ui/styles.css';
import './motyw.css';
import './globals.css';
import { AppFrame } from '@/components/AppFrame';
import { ToastProvider } from '@/components/ds';
import { asystentWlaczony, konspekt } from '@/lib/content';
import { ADRES, AUTORKA, NAZWA, X } from '@/lib/marka';

// Titles: an antiqua drawn for Polish, its diacritics designed in from the start.
const poltawski = Poltawski_Nowy({
  subsets: ['latin', 'latin-ext'],
  style: ['normal', 'italic'],
  variable: '--font-poltawski',
  display: 'swap',
});

// Reading: a Polish serif from 1918, revived by the team behind Półtawski Nowy,
// with a true italic for Latin names.
const brygada = Brygada_1918({
  subsets: ['latin', 'latin-ext'],
  style: ['normal', 'italic'],
  variable: '--font-brygada',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(ADRES),
  title: { default: NAZWA, template: `%s, ${NAZWA}` },
  // At most 160 characters, which is what a search result or a link preview shows.
  description: `Kurs ilustracji naukowej: rysunek i malarstwo przyrody, od szkicu do planszy. Pomysł i treść: ${AUTORKA}; projekt i kod z Claude.`,
  authors: [{ name: AUTORKA }],
  creator: AUTORKA,
  // A page's preview takes its own title and description; the card (opengraph-image.tsx) is shared by all.
  openGraph: { type: 'website', locale: 'pl_PL', siteName: NAZWA },
  twitter: { card: 'summary_large_image', site: X, creator: X },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f3ea' },
    { media: '(prefers-color-scheme: dark)', color: '#121612' },
  ],
};

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pl" className={`${poltawski.variable} ${brygada.variable}`}>
      <body className="bh-root">
        <ToastProvider>
          <AppFrame moduly={await konspekt()} asystent={asystentWlaczony}>{children}</AppFrame>
        </ToastProvider>
      </body>
    </html>
  );
}
