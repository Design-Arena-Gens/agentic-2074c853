import type { AppProps } from 'next/app';
import { useEffect } from 'react';
import '@/ui/global.css';

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    // prevent touch scrolling disrupting game
    const prevent = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', prevent);
    return () => document.removeEventListener('gesturestart', prevent);
  }, []);
  return <Component {...pageProps} />;
}
