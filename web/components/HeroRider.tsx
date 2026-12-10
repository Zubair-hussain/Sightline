'use client';
import { useEffect, useRef } from 'react';

/**
 * Engraved horse and rider galloping across the hero horizon: a transparent VP9 WebM that loops in place
 * while CSS carries it across. Browsers without WebM alpha show the poster frame; reduced motion keeps it still.
 */
export function HeroRider() {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { if (still.matches) el.pause(); else void el.play().catch(() => undefined); };
    el.playbackRate = 0.55; // slower gait so the stride matches the ground speed
    sync();
    const onShow = () => { if (!document.hidden) sync(); };
    still.addEventListener('change', sync);
    document.addEventListener('visibilitychange', onShow);
    return () => { still.removeEventListener('change', sync); document.removeEventListener('visibilitychange', onShow); };
  }, []);
  return (
    <div className="hero-rider" aria-hidden="true">
      <video ref={v} src="/assets/hero-rider.webm" poster="/assets/hero-rider.png" width={360} height={288} muted loop playsInline autoPlay preload="auto" disablePictureInPicture />
    </div>
  );
}
