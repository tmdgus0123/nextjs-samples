import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Header from '@/components/layout/Header';
import LeftMenu from '@/components/layout/LeftMenu';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Next.js Sample Library',
  description: 'Component and page sample code library',
};

/**
 * Renders the root application shell.
 * @param props Root layout props.
 * @param props.children Page content rendered inside the main area.
 * @returns Root HTML structure with header and side navigation.
 */
const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.ReactElement => {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <div className="grid h-screen overflow-hidden grid-rows-[64px_1fr] bg-slate-100 text-slate-900">
          <Header />
          <div className="grid h-full grid-cols-[auto_1fr] overflow-hidden">
            <LeftMenu />
            <main className="h-full overflow-auto p-5 md:p-8 flex-1">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
};

export default RootLayout;
