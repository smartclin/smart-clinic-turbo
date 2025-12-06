import type { Metadata } from 'next';
import Header from '@/components/header';
import Providers from '@/components/providers';
import { geistMono, geistSans } from '@/styles/fonts';
import '../styles/index.css';

export const metadata: Metadata = {
  title: 'smart-clinic',
  description: 'smart-clinic',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      className="scroll-smooth"
      lang="en"
      suppressHydrationWarning
    >
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Providers>
          <div className="grid h-svh grid-rows-[auto_1fr]">
            <Header />
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
