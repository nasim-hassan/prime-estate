'use client';

import { useState, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/admin/Sidebar';
import Topbar from '@/components/admin/Topbar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminHome = pathname === '/admin';
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar function
  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  // Toggle sidebar function
  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev);
  }, []);

  // Handle ESC key to close sidebar
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && sidebarOpen) {
        closeSidebar();
      }
    };

    document.addEventListener('keydown', handleEscKey);
    return () => document.removeEventListener('keydown', handleEscKey);
  }, [sidebarOpen, closeSidebar]);

  // Prevent body scroll when sidebar is open on mobile
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Topbar - Fixed at top */}
      {!isAdminHome && <Topbar onMenuClick={toggleSidebar} />}
      
      <div className={`flex ${!isAdminHome ? 'pt-16' : ''}`}>
        {/* Mobile sidebar backdrop overlay */}
        <div 
          className={`
            fixed inset-0 bg-black/50 z-30 lg:hidden
            transition-opacity duration-300
            ${sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
          `}
          onClick={closeSidebar}
          aria-hidden="true"
        />
        
        {/* Sidebar Container */}
        <div 
          className={`
            fixed inset-y-0 left-0 z-40
            transform transition-transform duration-300 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            lg:translate-x-0
          `}
        >
          <Sidebar onClose={closeSidebar} />
        </div>
        
        {/* Main content area - margin on desktop for sidebar space */}
        <main 
          className={`
            flex-1 w-full 
            lg:ml-64 
            p-4 sm:p-6 lg:p-8 
            min-h-[calc(100vh-4rem)]
            transition-all duration-300
          `}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
