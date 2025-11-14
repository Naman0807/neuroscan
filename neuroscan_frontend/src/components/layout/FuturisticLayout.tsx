"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigation } from "@/components/NavigationProvider";
import FuturisticSidebar from "./FuturisticSidebar";
import FuturisticHeader from "./FuturisticHeader";
import { ReactNode, useEffect, useState } from "react";

export default function FuturisticLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { isMobile, isCollapsed } = useNavigation();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // Don't show sidebar on auth pages or landing page
  const isAuthPage = pathname?.includes('/auth/') || pathname === '/';
  const showSidebar = user && !isAuthPage;
  const showHeader = user && !isAuthPage;

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-white to-primary-50 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-white to-primary-50 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900">
      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-30 dark:opacity-20 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, rgba(14, 165, 233, 0.1) 0%, transparent 50%), 
                           radial-gradient(circle at 80% 80%, rgba(168, 85, 247, 0.1) 0%, transparent 50%), 
                           radial-gradient(circle at 40% 20%, rgba(16, 185, 129, 0.1) 0%, transparent 50%)`
        }}></div>
      </div>

      {/* Sidebar */}
      {showSidebar && <FuturisticSidebar />}

      {/* Main Content */}
      <div className={`
        transition-all duration-300 ease-in-out relative
        ${showSidebar 
          ? isMobile 
            ? 'ml-0' 
            : isCollapsed 
              ? 'ml-20' 
              : 'ml-72'
          : 'ml-0'
        }
      `}>
        {/* Header */}
        {showHeader && <FuturisticHeader />}

        {/* Page Content */}
        <main className={`
          transition-all duration-300 ease-in-out
          ${showHeader ? 'pt-20' : ''}
          min-h-screen
        `}>
          <div className="p-6 animate-fade-in">
            {children}
          </div>
        </main>
      </div>

      {/* Floating Elements for visual interest */}
      <div className="fixed top-20 right-10 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl animate-float pointer-events-none"></div>
      <div className="fixed bottom-20 left-10 w-96 h-96 bg-secondary-500/10 rounded-full blur-3xl animate-float pointer-events-none" style={{ animationDelay: '2s' }}></div>
    </div>
  );
}