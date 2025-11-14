"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface NavigationContextType {
  isSidebarOpen: boolean;
  isMobile: boolean;
  isCollapsed: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;
  openSidebar: () => void;
  toggleCollapse: () => void;
  setCollapsed: (collapsed: boolean) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize state from localStorage and detect mobile
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedOpen = localStorage.getItem('neuroscan_sidebar_open');
      const savedCollapsed = localStorage.getItem('neuroscan_sidebar_collapsed');
      const isMobileDevice = window.innerWidth < 1024;
      
      setIsSidebarOpen(savedOpen ? JSON.parse(savedOpen) : !isMobileDevice);
      setIsCollapsed(savedCollapsed ? JSON.parse(savedCollapsed) : false);
      setIsMobile(isMobileDevice);
      setIsInitialized(true);
    }
  }, []);

  // Handle window resize with debouncing
  useEffect(() => {
    if (!isInitialized) return;

    let resizeTimer: NodeJS.Timeout;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const mobile = window.innerWidth < 1024;
        setIsMobile(mobile);
        
        // Auto-close sidebar on mobile, restore desktop state
        if (mobile && isSidebarOpen) {
          setIsSidebarOpen(false);
        } else if (!mobile && !isSidebarOpen && !isCollapsed) {
          setIsSidebarOpen(true);
        }
      }, 150);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimer);
    };
  }, [isSidebarOpen, isCollapsed, isInitialized]);

  // Save to localStorage whenever state changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('neuroscan_sidebar_open', JSON.stringify(isSidebarOpen));
    }
  }, [isSidebarOpen]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('neuroscan_sidebar_collapsed', JSON.stringify(isCollapsed));
    }
  }, [isCollapsed]);

  const toggleSidebar = () => {
    if (isMobile) {
      setIsSidebarOpen(!isSidebarOpen);
    } else {
      setIsCollapsed(!isCollapsed);
    }
  };

  const closeSidebar = () => {
    if (isMobile) {
      setIsSidebarOpen(false);
    }
  };

  const openSidebar = () => {
    if (isMobile) {
      setIsSidebarOpen(true);
    } else if (isCollapsed) {
      setIsCollapsed(false);
    }
  };

  const toggleCollapse = () => {
    if (!isMobile) {
      setIsCollapsed(!isCollapsed);
    }
  };

  const setCollapsed = (collapsed: boolean) => {
    if (!isMobile) {
      setIsCollapsed(collapsed);
    }
  };

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isMobile && isSidebarOpen) {
        const target = event.target as Element;
        if (!target.closest('[data-sidebar]') && !target.closest('[data-sidebar-toggle]')) {
          setIsSidebarOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobile, isSidebarOpen]);

  return (
    <NavigationContext.Provider value={{
      isSidebarOpen,
      isMobile,
      isCollapsed,
      toggleSidebar,
      closeSidebar,
      openSidebar,
      toggleCollapse,
      setCollapsed
    }}>
      {children}
    </NavigationContext.Provider>
  );
}

export const useNavigation = () => {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};