import type { Metadata, Viewport } from 'next';
import { Brygada_1918, Poltawski_Nowy } from 'next/font/google';
import '@bighat/ui/styles.css';
import './motyw.css';
import './globals.css';
import { AppFrame } from '@/components/AppFrame';
import { ToastProvider } from '@/components/ds';
import { konspekt } from '@/lib/content';
import { AUTORKA, NAZWA } from '@/lib/marka';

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
  title: { default: NAZWA, template: `%s, ${NAZWA}` },
  description: 'Kurs ilustracji naukowej po polsku: rysunek i malarstwo roślin, ptaków, owadów i życia morza, od szkicu do planszy.',
  authors: [{ name: AUTORKA }],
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
          <AppFrame moduly={await konspekt()}>{children}</AppFrame>
        </ToastProvider>
      </body>
    </html>
  );
}
