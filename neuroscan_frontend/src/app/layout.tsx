import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/contexts/AuthContext'
import { ScanProvider } from '@/contexts/ScanContext'
import { ThemeProvider } from '@/components/ThemeProvider'
import { NavigationProvider } from '@/components/NavigationProvider'
import FuturisticLayout from '@/components/layout/FuturisticLayout'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'NeuroScan AI - Brain Tumor Detection',
  description: 'Advanced AI-powered brain tumor detection from MRI scans',
  keywords: ['medical AI', 'brain tumor', 'MRI analysis', 'neuroscience', 'machine learning'],
  authors: [{ name: 'NeuroScan AI Team' }],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0ea5e9' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' }
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider>
          <AuthProvider>
            <ScanProvider>
              <NavigationProvider>
                <FuturisticLayout>
                  {children}
                </FuturisticLayout>
              </NavigationProvider>
            </ScanProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}