/**
 * Router sederhana berbasis hash (#/markas). Tanpa pustaka tambahan, dan tetap jalan
 * di hosting statis mana pun serta saat offline.
 */
import { useEffect, useState } from 'react';

function bagian(): string[] {
  return location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
}

export function useRute(): string[] {
  const [r, setR] = useState(bagian);
  useEffect(() => {
    const ubah = () => setR(bagian());
    window.addEventListener('hashchange', ubah);
    return () => window.removeEventListener('hashchange', ubah);
  }, []);
  return r;
}

export function pergi(jalur: string) {
  location.hash = '#/' + jalur;
}

export const href = (jalur: string) => '#/' + jalur;
