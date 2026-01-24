'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const isAdminRoute = pathname?.startsWith('/admin');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent hydration mismatch by rendering consistent content on server
  if (!mounted) {
    return <>{children}</>;
  }

  if (isAdminRoute) {
    // Admin routes: no header, no footer, no padding
    return <>{children}</>;
  }

  // Public routes: with header and footer
  return (
    <>
      <Navbar />
      <main className="pt-16">{children}</main>
      <Footer />
    </>
  );
}
