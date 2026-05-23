import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import Navbar from './components/Navbar';
import ServiceWorkerRegistrar from './components/ServiceWorkerRegistrar';

export const metadata = {
  title: 'Contest Tracker',
  description: 'Track all coding contests in one place',
  icons: {
    icon: '/bell.svg',
  },
  manifest: '/manifest.json', // TASK 4: PWA manifest
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        {/* TASK 4: theme-color meta for PWA */}
        <head>
          <meta name="theme-color" content="#0f172a" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="default" />
          <meta name="apple-mobile-web-app-title" content="ContestTracker" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        </head>
        <body className="antialiased">
          {/* TASK 4: Register service worker (client component) */}
          <ServiceWorkerRegistrar />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
