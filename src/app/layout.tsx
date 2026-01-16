import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthSessionProvider } from '@/components/providers/session-provider';
import { MigrationProvider } from '@/components/providers/migration-provider';

export const metadata: Metadata = {
  title: 'Finanças Zen',
  description: 'Seu assistente financeiro pessoal para uma vida mais tranquila.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AuthSessionProvider>
          <MigrationProvider>
            {children}
          </MigrationProvider>
        </AuthSessionProvider>
        <Toaster />
      </body>
    </html>
  );
}
