import localFont from 'next/font/local';
import './globals.css';

const display = localFont({
  src: '../public/fonts/michroma-400.woff2',
  weight: '400',
  variable: '--font-display',
  display: 'swap',
});

const body = localFont({
  src: '../public/fonts/hanken-grotesk-var.woff2',
  weight: '100 900',
  variable: '--font-body',
  display: 'swap',
});

export const metadata = {
  title: 'Lilates | Physiotherapist-led Pilates in Bali and Central Java',
  description:
    'Pilates led by certified physiotherapists since 2010, in seven studios across Bali and Central Java. 1-on-1, Duo and Group sessions.',
};

export const viewport = { themeColor: '#1f1f24' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');setTimeout(function(){if(!window.__lilMotion)document.documentElement.classList.remove('js')},2000);",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
