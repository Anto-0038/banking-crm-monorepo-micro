import './globals.css';
import { ReduxProvider } from '@/redux/Provider';

export const metadata = {
  title: 'Sistem CRM Banking - Operasional Teller',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-100 min-h-screen">
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
