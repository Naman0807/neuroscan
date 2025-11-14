"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";

export default function DemoPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const [message, setMessage] = useState("");

  const handleLogout = async () => {
    try {
      await logout();
      setMessage("✅ You have been logged out. Try refreshing the page to see persistent login in action.");
    } catch (error) {
      setMessage("❌ Error during logout");
    }
  };

  const checkLocalStorage = () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('neuroscan_access_token');
      const userData = localStorage.getItem('neuroscan_user');
      const sessionStart = localStorage.getItem('neuroscan_session_start');
      
      let info = [];
      if (token) info.push("✅ Access Token found");
      if (userData) info.push("✅ User Data found");
      if (sessionStart) {
        const sessionAge = Date.now() - parseInt(sessionStart);
        const days = sessionAge / (24 * 60 * 60 * 1000);
        info.push(`✅ Session started ${days.toFixed(1)} days ago`);
      }
      
      setMessage(info.length > 0 ? info.join('\n') : "❌ No authentication data found");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Persistent Login Demo
          </h1>
          <p className="text-lg text-gray-600">
            See how NeuroScan AI keeps you logged in across browser sessions
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Current Status */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Current Authentication Status
            </h2>
            
            {isAuthenticated && user ? (
              <div className="space-y-3">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-green-700 font-medium">Authenticated</span>
                </div>
                
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm text-gray-600">
                    <strong>Username:</strong> {user.username}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Role:</strong> {user.role}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>User ID:</strong> {user.id}
                  </p>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="text-red-700 font-medium">Not Authenticated</span>
                </div>

                <div className="space-y-2">
                  <Link
                    href="/auth/login"
                    className="block w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium text-center transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    href="/auth/register"
                    className="block w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium text-center transition-colors"
                  >
                    Register
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* LocalStorage Inspector */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              LocalStorage Inspector
            </h2>
            
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Check what authentication data is stored in your browser:
              </p>
              
              <button
                onClick={checkLocalStorage}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Check LocalStorage
              </button>

              {message && (
                <div className="bg-gray-50 p-3 rounded">
                  <pre className="text-xs text-gray-700 whitespace-pre-line">
                    {message}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">
            How Persistent Login Works
          </h3>
          
          <div className="grid md:grid-cols-2 gap-6 text-sm text-blue-800">
            <div>
              <h4 className="font-medium mb-2">🔐 Login Process</h4>
              <ol className="space-y-1 list-decimal list-inside">
                <li>Enter your credentials</li>
                <li>Tokens stored in localStorage</li>
                <li>Session timestamp recorded</li>
                <li>Stay logged in for 7 days</li>
              </ol>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">🔄 Return Visit</h4>
              <ol className="space-y-1 list-decimal list-inside">
                <li>Open app after days</li>
                <li>Check localStorage for tokens</li>
                <li>Validate session age</li>
                <li>Auto-login if valid</li>
              </ol>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-blue-100 rounded">
            <p className="text-sm text-blue-700">
              <strong>Security Note:</strong> Sessions automatically expire after 7 days for security. 
              You'll be prompted to login again for your protection.
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-8 text-center">
          <Link
            href="/dashboard"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}