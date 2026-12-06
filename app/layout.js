import { Playfair_Display, Parisienne, Nunito_Sans } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/components/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ScrollProgress, BackToTop } from '@/components/Effects';
import { getSettings } from '@/lib/supabase';

const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });
const parisienne = Parisienne({ subsets: ['latin'], weight: '400', variable: '--font-parisienne', display: 'swap' });
const nunito = Nunito_Sans({ subsets: ['latin'], variable: '--font-nunito', display: 'swap' });

export const metadata = {
  title: { default: 'Yarn Whisper — Bespoke Crochet Artistry', template: '%s · Yarn Whisper' },
  description: 'Handmade crochet flowers, clips, keychains and keepsakes. Bespoke crochet artistry, crafted with love in Bangladesh.',
  icons: { icon: '/logo.jpg' },
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }) {
  const s = await getSettings();
  return (
    <html lang="en" className={`${playfair.variable} ${parisienne.variable} ${nunito.variable}`}>
      <body>
        <CartProvider>
          <ScrollProgress />
          <Header announcement={s.announcement || ''} />
          <main>{children}</main>
          <Footer facebook={s.facebook_url} instagram={s.instagram_url} whatsapp={s.whatsapp} email={s.contact_email} />
          <BackToTop />
        </CartProvider>
      </body>
    </html>
  );
}