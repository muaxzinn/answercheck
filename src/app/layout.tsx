import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Thai, Inter, JetBrains_Mono, Sarabun } from 'next/font/google';
import 'katex/dist/katex.min.css';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const ibmThai = IBM_Plex_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-thai',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

const sarabun = Sarabun({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sarabun',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AnswerCheck — กระดาษคำตอบไฮบริด & สแกน OMR',
  description:
    'กระดาษคำตอบออนไลน์แบบไฮบริด ปริ้นกระดาษฝน A4 และสแกนตรวจคำตอบด้วยกล้อง เก็บข้อมูลในเครื่อง 100%',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'AnswerCheck',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="th"
      className={`${inter.variable} ${ibmThai.variable} ${jetbrainsMono.variable} ${sarabun.variable} dark`}
      suppressHydrationWarning
    >
      <body className="bg-[#F5F5F3] text-[#18181B] dark:bg-[#0B0D11] dark:text-[#F4F4F5] font-sans antialiased min-h-dvh leading-relaxed selection:bg-indigo-500/20 ">
        {children}
      </body>
    </html>
  );
}
