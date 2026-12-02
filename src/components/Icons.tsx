import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 20, sw = 1.7): SVGProps<SVGSVGElement> => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: sw, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
});

export const IPlus = ({ size, ...p }: P) => <svg {...base(size, 1.9)} {...p}><path d="M12 5v14M5 12h14" /></svg>;
export const IMoins = ({ size, ...p }: P) => <svg {...base(size, 1.9)} {...p}><path d="M5 12h14" /></svg>;
export const IRetour = ({ size, ...p }: P) => <svg {...base(size, 1.8)} {...p}><path d="M15 5l-7 7 7 7" /></svg>;
export const ISuivant = ({ size, ...p }: P) => <svg {...base(size, 1.8)} {...p}><path d="M9 5l7 7-7 7" /></svg>;
export const IAccueil = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><path d="M4 11l8-7 8 7v9h-5v-6h-6v6H4z" /></svg>;
export const ICalendrier = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>;
export const IEnvoyer = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><path d="M12 15V4M8 8l4-4 4 4" /><path d="M5 13v6h14v-6" /></svg>;
export const IFiche = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><path d="M7 3h7l4 4v14H7z" /><path d="M10 11h5M10 15h5" /></svg>;
export const IGrille = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>;
export const IHorloge = ({ size, ...p }: P) => <svg {...base(size, 1.4)} {...p}><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M10 3h4" /></svg>;
export const ICadenas = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>;
export const ICoche = ({ size, ...p }: P) => <svg {...base(size, 2.4)} {...p}><path d="M5 12l5 5 9-10" /></svg>;
export const IWhatsapp = ({ size, ...p }: P) => <svg {...base(size, 1.7)} {...p}><path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-4-1z" /></svg>;
export const IMail = ({ size, ...p }: P) => <svg {...base(size, 1.7)} {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>;
export const IPhoto = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>;
export const IGalerie = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><rect x="3.5" y="5" width="17" height="14" rx="2.5" /><circle cx="9" cy="10" r="1.6" /><path d="M4 17l4.5-4.5 3.5 3.5 3-3 5 5" /></svg>;
export const IAgrandir = ({ size, ...p }: P) => <svg {...base(size, 2)} {...p}><path d="M14 4h6v6M20 4l-6.5 6.5M10 20H4v-6M4 20l6.5-6.5" /></svg>;
export const ITelecharger = ({ size, ...p }: P) => <svg {...base(size, 1.7)} {...p}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>;
export const IEquipe = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 19c0-3 3-5 6-5s6 2 6 5M15 14c3 0 6 1.5 6 4" /></svg>;
export const IRecherche = ({ size, ...p }: P) => <svg {...base(size, 1.7)} {...p}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg>;
export const IFermer = ({ size, ...p }: P) => <svg {...base(size, 1.8)} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>;
export const ICorbeille = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>;
export const ICrayon = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>;
export const IImprimer = ({ size, ...p }: P) => <svg {...base(size, 1.6)} {...p}><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3" /><rect x="7" y="14" width="10" height="7" /></svg>;
export const IDescendre = ({ size, ...p }: P) => <svg {...base(size, 1.8)} {...p}><path d="M6 9l6 6 6-6" /></svg>;
