import './globals.css';
import { Inter } from 'next/font/google';
import LayoutWrapper from '@/components/layout/LayoutWrapper';
import ErrorBoundary from '@/components/ErrorBoundary';
import ToastContainer from '@/components/ToastContainer';

const inter = Inter({
  subsets: ['latin'],
});

export const metadata = {
  title: 'PrimeEstate - Find Your Dream Property in Bangladesh',
  description: 'Discover the perfect property across major cities in Bangladesh. Browse through thousands of listings and find your ideal home.',
  keywords: 'real estate, property, Bangladesh, Dhaka, apartments, villas, buy property, rent property',
  icons: {
    icon: '/prime_estate.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body suppressHydrationWarning>
        <ErrorBoundary>
          <LayoutWrapper>{children}</LayoutWrapper>
          <ToastContainer />
        </ErrorBoundary>
      </body>
    </html>
  );
}
