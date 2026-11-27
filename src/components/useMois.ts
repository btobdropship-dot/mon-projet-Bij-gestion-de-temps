import { useState } from 'react';
import { grilleMois } from '../lib/format';

export function useMois() {
  const now = new Date();
  const [m, setM] = useState({ a: now.getFullYear(), m: now.getMonth() });
  const decaler = (n: number) =>
    setM(({ a, m: mm }) => {
      const d = new Date(a, mm + n, 1);
      return { a: d.getFullYear(), m: d.getMonth() };
    });
  return { annee: m.a, mois: m.m, cellules: grilleMois(m.a, m.m), precedent: () => decaler(-1), suivant: () => decaler(1) };
}
