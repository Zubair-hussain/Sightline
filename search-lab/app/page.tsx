import { Backdrop } from '@/components/Backdrop';
import { Lab } from '@/components/Lab';

export default function Home() {
  return (
    <>
      <Backdrop />
      <main className="stage"><Lab /></main>
    </>
  );
}
