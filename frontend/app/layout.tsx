'use client';

import { Inter } from 'next/font/google';
import './globals.css';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@/theme/ThemeContext';
import NavigationBar from '@/components/NavigationBar';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          <CssBaseline />
          <NavigationBar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
