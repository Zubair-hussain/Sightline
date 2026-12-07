'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/** Animated three.js background: slow light beams from the top left and drifting green dust. Static for people who prefer reduced motion. */
export function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return; }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 8;

    const beams: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(0.9 + i * 0.35, 16),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05 + i * 0.012, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      m.position.set(-6 + i * 0.9, 4, -2);
      m.rotation.z = -0.62;
      scene.add(m); beams.push(m);
    }

    const count = 140;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { pos[i * 3] = (Math.random() - 0.5) * 18; pos[i * 3 + 1] = (Math.random() - 0.5) * 11; pos[i * 3 + 2] = (Math.random() - 0.5) * 6; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x30d158, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false }));
    scene.add(dust);

    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    const clock = new THREE.Clock();
    const frame = () => {
      const t = clock.getElapsedTime();
      beams.forEach((b, i) => { (b.material as THREE.MeshBasicMaterial).opacity = 0.05 + i * 0.012 + Math.sin(t * 0.4 + i) * 0.018; b.position.x = -6 + i * 0.9 + Math.sin(t * 0.15 + i) * 0.4; });
      dust.rotation.y = t * 0.02; dust.position.y = Math.sin(t * 0.2) * 0.2;
      renderer.render(scene, camera);
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      geo.dispose(); beams.forEach((b) => { b.geometry.dispose(); (b.material as THREE.Material).dispose(); });
      (dust.material as THREE.Material).dispose(); renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} className="backdrop" aria-hidden="true" />;
}
