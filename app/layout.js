import './globals.css';
import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import SessionProvider from '@/components/SessionProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Faculty Submission Portal',
  description: 'A secure platform for faculty research paper submissions and admin review',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider>
          {children}
          <Toaster position="top-right" />
        </SessionProvider>
      </body>
    </html>
  );
}
