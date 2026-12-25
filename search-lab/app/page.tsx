import type { Metadata } from 'next';
import { Backdrop } from '@/components/Backdrop';
import { Lab } from '@/components/Lab';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Home() {
  return (
    <>
      <Backdrop />
      <main className="stage"><Lab /></main>
    </>
  );
}
