import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider } from "react-router";
import { router } from './router.jsx';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AuthProvider from './Context/AuthProvider.jsx';
import { SkeletonTheme } from 'react-loading-skeleton';
import "react-loading-skeleton/dist/skeleton.css";
import SplashScreen from './Components/SplashScreen/SplashScreen.jsx';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 5, // 10 seconds
        },
    },
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js");
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Toaster
      gutter={10}
      toastOptions={{
        duration: 4000,
        style: {
          background: 'var(--toast-bg)',
          color: 'var(--toast-text)',
          border: '1px solid var(--toast-border)',
          borderRadius: '14px',
          padding: '12px 16px',
          boxShadow: '0 12px 32px rgba(15, 23, 42, 0.12)',
          fontFamily: 'inherit',
          fontSize: '14px',
          fontWeight: 500,
          maxWidth: 'calc(100vw - 32px)',
        },
        success: {
          iconTheme: {
            primary: 'var(--toast-success)',
            secondary: 'var(--toast-icon-bg)',
          },
        },
        error: {
          iconTheme: {
            primary: 'var(--toast-error)',
            secondary: 'var(--toast-icon-bg)',
          },
        },
        loading: {
          iconTheme: {
            primary: 'var(--toast-success)',
            secondary: 'var(--toast-icon-bg)',
          },
        },
      }}
    />
    <AuthProvider>
      <SplashScreen />
      <QueryClientProvider client={queryClient}>
        <SkeletonTheme baseColor="var(--skeleton-base)" highlightColor="var(--skeleton-highlight)">
          <RouterProvider router={router} />
        </SkeletonTheme>
      </QueryClientProvider>
    </AuthProvider>
  </StrictMode>,
)
