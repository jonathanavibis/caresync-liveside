import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FloatingAiChatbot } from '@/components/layout/FloatingAiChatbot';
import { ScrollProgressBar } from '@/components/shared/MotionPrimitives';
import { Toaster } from '@/components/ui/sonner';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata = {
  title: 'CareSync | Verified Doctor Booking & Telehealth Platform',
  description:
    'Book verified specialists, manage clinical consultations, and access AI-assisted triage on CareSync.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen flex-col font-sans`}
      >
        <AuthProvider>
          <ScrollProgressBar />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingAiChatbot />
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
