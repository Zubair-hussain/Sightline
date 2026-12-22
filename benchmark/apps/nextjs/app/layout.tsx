import type { ReactNode } from 'react';
import './globals.css';

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><head><script src="/blocking.js" /></head><body>{children}</body></html>;
}
