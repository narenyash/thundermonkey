import { useEffect, useRef } from 'react';
import { media } from '../lib/format.js';

/* Loads and plays only while near the screen. If it cannot play, the poster stays. */
export default function LazyVideo({ name }) {
  const ref = useRef(null);
  const visible = useRef(false);

  useEffect(() => {
    const v = ref.current;
    v.muted = true;
    const sync = () => {
      if (visible.current) v.play().catch(() => {});
      else v.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (entry.isIntersecting && !v.getAttribute('src') && !v.classList.contains('still')) v.src = media(`${name}.mp4`);
      sync();
    }, { rootMargin: '200px' });
    observer.observe(v);
    addEventListener('pointerdown', sync);
    return () => { observer.disconnect(); removeEventListener('pointerdown', sync); };
  }, [name]);

  return <video ref={ref} poster={media(`${name}.jpg`)} muted loop playsInline aria-hidden="true" onError={e => e.currentTarget.classList.add('still')} />;
}
