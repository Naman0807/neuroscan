"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigation } from "@/components/NavigationProvider";
import { useTheme } from "@/components/ThemeProvider";
import Link from "next/link";
import { useState } from "react";

export default function FuturisticSidebar() {
  const { user, logout } = useAuth();
  const { isSidebarOpen, isMobile, isCollapsed, closeSidebar, toggleCollapse } = useNavigation();
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  const handleLogout = () => {
    logout();
    window.location.href = "/auth/login";
  };

  // Public navigation items
  const publicNavItems = [
    { 
      href: "/", 
      label: "Home", 
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
    },
    { 
      href: "#features", 
      label: "Features", 
      icon: "M13 10V3L4 14h7v7l9-11h-7z"
    },
    { 
      href: "#about", 
      label: "About", 
      icon: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    },
  ];

  // Authenticated navigation items
  const authenticatedNavItems = [
    { 
      href: "/dashboard", 
      label: "Dashboard", 
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
    },
    { 
      href: "/scans/upload", 
      label: "Upload Scan", 
      icon: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
    },
    { 
      href: "/scans", 
      label: "Scans", 
      icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    },
    { 
      href: "/patients", 
      label: "Patients", 
      icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
    },
    { 
      href: "/statistics", 
      label: "Analytics", 
      icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 0 1 2-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 0 1 2-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    },
  ];

  const navItems = user ? authenticatedNavItems : publicNavItems;

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside 
        data-sidebar
        className={`
          fixed top-0 left-0 z-50 h-screen bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl border-r border-white/10
          transform transition-all duration-300 ease-in-out
          ${isMobile 
            ? `${isSidebarOpen ? 'translate-x-0 w-72' : '-translate-x-full w-72'}` 
            : `${isCollapsed ? 'w-20' : 'w-72'} translate-x-0`
          }
          ${!isMobile && 'hover:shadow-2xl'}
        `}
      >
        <div className="h-full flex flex-col">
          {/* Header with Logo */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-success-500 rounded-full animate-pulse shadow-lg"></div>
              </div>
              {(!isMobile && !isCollapsed) && (
                <div className="flex flex-col animate-fade-in">
                  <span className="text-xl font-bold text-gradient">NeuroScan</span>
                  <span className="text-xs text-neutral-500">AI Medical Platform</span>
                </div>
              )}
            </Link>

            {/* Desktop Collapse Toggle */}
            {!isMobile && (
              <button
                onClick={toggleCollapse}
                data-sidebar-toggle
                className="w-8 h-8 rounded-lg bg-white/50 dark:bg-neutral-800/50 flex items-center justify-center hover:bg-white/70 dark:hover:bg-neutral-700/50 transition-all duration-200 group"
                title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <svg 
                  className={`w-4 h-4 text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-neutral-100 transform transition-transform duration-200 ${isCollapsed ? 'rotate-180' : ''}`} 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}

            {/* Mobile Close Button */}
            {isMobile && (
              <button
                onClick={closeSidebar}
                data-sidebar-toggle
                className="w-8 h-8 rounded-lg bg-white/50 dark:bg-neutral-800/50 flex items-center justify-center hover:bg-white/70 dark:hover:bg-neutral-700/50 transition-all duration-200 lg:hidden"
                title="Close sidebar"
              >
                <svg className="w-4 h-4 text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-neutral-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-300 dark:scrollbar-thumb-neutral-700">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => isMobile && closeSidebar()}
                className={`
                  group relative flex items-center px-4 py-3 rounded-xl transition-all duration-200
                  ${isActive(item.href) 
                    ? 'bg-gradient-to-r from-primary-500/20 to-secondary-500/20 text-primary-600 dark:text-primary-400 border border-primary-500/30 shadow-lg' 
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-white/50 dark:hover:bg-neutral-800/50'
                  }
                  ${isCollapsed && !isMobile ? 'justify-center' : ''}
                `}
                title={isCollapsed && !isMobile ? item.label : undefined}
              >
                <div className={`
                  w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 flex-shrink-0
                  ${isActive(item.href) 
                    ? 'bg-gradient-to-br from-primary-500 to-secondary-500 text-white shadow-lg' 
                    : 'bg-neutral-100 dark:bg-neutral-800 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/30'
                  }
                `}>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                </div>
                {(!isCollapsed || isMobile) && (
                  <span className="ml-3 font-medium truncate">{item.label}</span>
                )}
                
                {/* Active indicator */}
                {isActive(item.href) && !isCollapsed && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-primary-500 to-secondary-500 rounded-r-full shadow-lg"></div>
                )}
              </Link>
            ))}
          </nav>

          {/* User Section */}
          {user && (
            <div className="p-4 border-t border-white/10">
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className={`
                    w-full flex items-center px-4 py-3 rounded-xl hover:bg-white/50 dark:hover:bg-neutral-800/50 transition-all duration-200
                    ${isCollapsed && !isMobile ? 'justify-center' : ''}
                  `}
                  title={isCollapsed && !isMobile ? user.username : undefined}
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-white font-semibold">
                        {user.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-success-500 rounded-full border-2 border-white dark:border-neutral-900 shadow-md"></div>
                  </div>
                  {(!isCollapsed || isMobile) && (
                    <>
                      <div className="ml-3 flex-1 text-left truncate">
                        <div className="font-medium text-neutral-900 dark:text-neutral-100 truncate">{user.username}</div>
                        <div className="text-xs text-neutral-500">{user.role}</div>
                      </div>
                      <svg className="w-4 h-4 text-neutral-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </>
                  )}
                </button>

                {/* Profile Dropdown */}
                {isProfileOpen && (!isCollapsed || isMobile) && (
                  <div className="absolute bottom-full left-0 right-0 mb-2 glass-card rounded-xl p-2 space-y-1 shadow-xl border border-white/10 animate-fade-in">
                    <button
                      onClick={() => {
                        setTheme(theme === 'light' ? 'dark' : 'light');
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center px-3 py-2 rounded-lg text-sm text-neutral-700 dark:text-neutral-300 hover:bg-white/50 dark:hover:bg-neutral-800/50 transition-colors"
                    >
                      <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                      </svg>
                      {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center px-3 py-2 rounded-lg text-sm text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-error-900/20 transition-colors"
                    >
                      <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Theme Toggle (for non-authenticated users) */}
          {!user && (
            <div className="p-4 border-t border-white/10">
              <button
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className={`
                  w-full flex items-center px-4 py-3 rounded-xl hover:bg-white/50 dark:hover:bg-neutral-800/50 transition-all duration-200
                  ${isCollapsed && !isMobile ? 'justify-center' : ''}
                `}
                title={isCollapsed && !isMobile ? (theme === 'light' ? 'Dark Mode' : 'Light Mode') : undefined}
              >
                <div className="w-10 h-10 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-neutral-600 dark:text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                </div>
                {(!isCollapsed || isMobile) && (
                  <span className="ml-3 font-medium text-neutral-700 dark:text-neutral-300">
                    {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}