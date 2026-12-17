import type { Metadata, Viewport } from 'next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import Chrome from '@/components/chrome/Chrome';
import Motion from '@/components/chrome/Motion';
import { site } from '@/content/site';
import { bootScript } from '@/lib/boot';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], style: ['normal', 'italic'], variable: '--font-archivo', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });
const description = 'Supratim Hazarika is a frontend and Applied AI engineer in Bengaluru, building React products at scale and the AI systems behind them.';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Frontend & Applied AI Engineer`, template: `%s | ${site.name}` },
  description,
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName: site.name, title: `${site.name} | Frontend & Applied AI Engineer`, description },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#efe6dc' }, { media: '(prefers-color-scheme: dark)', color: '#131015' }] };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: bootScript }} /></head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Chrome />
        <main id="main">{children}</main>
        <Motion />
      </body>
    </html>
  );
}
