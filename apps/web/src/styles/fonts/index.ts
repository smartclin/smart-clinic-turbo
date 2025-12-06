import localFont from 'next/font/local';

export const geistSans = localFont({
  src: './GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900'
});

export const geistMono = localFont({
  src: './GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900'
});

// Arabic font: Naskh (Primary Arabic)
export const poppins = localFont({
  src: [
    {
      path: './poppins-300.woff2',
      weight: '300',
      style: 'normal'
    },
    {
      path: './poppins-400.woff2',
      weight: '400',
      style: 'normal'
    },
    {
      path: './poppins-500.woff2',
      weight: '500',
      style: 'normal'
    },
    {
      path: './poppins-600.woff2',
      weight: '600',
      style: 'normal'
    },
    {
      path: './poppins-700.woff2',
      weight: '700',
      style: 'normal'
    },
    {
      path: './poppins-800.woff2',
      weight: '800',
      style: 'normal'
    }
  ],
  variable: '--font-poppins',
  display: 'swap'
});
