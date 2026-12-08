import { Playfair_Display, Parisienne, Nunito_Sans } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/components/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ScrollProgress, BackToTop } from '@/components/Effects';
import { getSettings } from '@/lib/supabase';
import { SITE_URL } from '@/lib/utils';

const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });
const parisienne = Parisienne({ subsets: ['latin'], weight: '400', variable: '--font-parisienne', display: 'swap' });
const nunito = Nunito_Sans({ subsets: ['latin'], variable: '--font-nunito', display: 'swap' });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Yarn Whisper — Bespoke Crochet Artistry', template: '%s · Yarn Whisper' },
  description: 'Handmade crochet flowers, clips, keychains and keepsakes. Bespoke crochet artistry, crafted with love in Bangladesh. Delivery nationwide.',
  keywords: ['crochet', 'handmade', 'Bangladesh', 'crochet flowers', 'amigurumi', 'keychains', 'hair clips', 'Yarn Whisper'],
  icons: { icon: '/logo.jpg' },
  openGraph: {
    type: 'website',
    siteName: 'Yarn Whisper',
    title: 'Yarn Whisper — Bespoke Crochet Artistry',
    description: 'Handmade crochet flowers, clips, keychains and keepsakes — crafted with love in Bangladesh.',
    images: [{ url: '/cover.jpg', width: 1696, height: 624, alt: 'Yarn Whisper — handmade crochet' }],
  },
  twitter: { card: 'summary_large_image', title: 'Yarn Whisper — Bespoke Crochet Artistry', images: ['/cover.jpg'] },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }) {
  const s = await getSettings();
  return (
    <html lang="en" className={`${playfair.variable} ${parisienne.variable} ${nunito.variable}`}>
      <body>
        <CartProvider>
          <ScrollProgress />
          <Header announcement={s.announcement || ''} />
          <main>{children}</main>
          <Footer facebook={s.facebook_url} instagram={s.instagram_url} whatsapp={s.whatsapp} email={s.contact_email}
            telegram={s.telegram_url} otherLabel={s.other_label} otherUrl={s.other_url} />
          <BackToTop />
        </CartProvider>
      </body>
    </html>
  );
}