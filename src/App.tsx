import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './data/store';
import Connexion from './screens/Connexion';
import { Equipe, PageMembre } from './screens/Equipe';
import Pointage from './screens/Pointage';
import Accueil from './screens/mobile/Accueil';
import Calendrier from './screens/mobile/Calendrier';
import Fiche from './screens/mobile/Fiche';
import { AtelierCollegues, Fiches } from './screens/mobile/Listes';
import Atelier from './screens/desktop/Atelier';
import CalendrierAtelier from './screens/desktop/CalendrierAtelier';
import FicheDesk from './screens/desktop/FicheDesk';
import { DeskLayout } from './screens/desktop/Layout';
import Patron from './screens/desktop/Patron';
import { Monogramme } from './components/Bits';
import { BottomNav } from './components/Phone';
import { FinAnimation } from './components/FinAnimation';
import { Profil } from './components/Profil';

function useOrdinateur() {
  const q = '(min-width: 960px)';
  const [ok, setOk] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setOk(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return ok;
}

/** Tableau de bord du patron sur téléphone. */
function PatronMobile({ onglet }: { onglet?: 'cours' | 'fin' }) {
  const { moi } = useStore();
  const [profil, setProfil] = useState(false);
  return (
    <div style={{ padding: '22px 16px 120px', display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 720, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Monogramme size={40} />
          <span className="serif" style={{ fontSize: 17, fontWeight: 600 }}>Origine Joaillier · Direction</span>
        </div>
        <button className="icon-btn" aria-label={`Mon profil (${moi.prenom})`} onClick={() => setProfil(true)} style={{ fontWeight: 600, color: 'var(--bordeaux)' }}>{moi.prenom.charAt(0)}</button>
      </div>
      <Patron ongletInitial={onglet} />
      <BottomNav />
      {profil && <Profil onClose={() => setProfil(false)} />}
    </div>
  );
}

function Telephone() {
  const { moi } = useStore();
  const patron = moi.role === 'patron';
  return (
    <Routes>
      <Route path="/" element={patron ? <PatronMobile /> : <Accueil />} />
      <Route path="/projets" element={<Accueil />} />
      <Route path="/heures" element={<Pointage />} />
      <Route path="/calendrier" element={<Calendrier />} />
      <Route path="/fiches" element={patron ? <PatronMobile onglet="fin" /> : <Fiches />} />
      <Route path="/mes-fiches" element={<Fiches />} />
      <Route path="/atelier" element={<AtelierCollegues />} />
      <Route path="/equipe" element={<Equipe />} />
      <Route path="/profil/:id" element={<PageMembre />} />
      <Route path="/fiche/:id" element={<Fiche />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function Ordinateur() {
  const { moi } = useStore();
  const patron = moi.role === 'patron';
  return (
    <DeskLayout>
      <Routes>
        <Route path="/" element={patron ? <Patron /> : <Atelier />} />
        <Route path="/projets" element={<Atelier />} />
        <Route path="/fiches" element={patron ? <Patron ongletInitial="fin" /> : <Patron mode="mes" />} />
        <Route path="/mes-fiches" element={<Patron mode="mes" />} />
        <Route path="/atelier" element={<Patron mode="atelier" />} />
        <Route path="/calendrier" element={<CalendrierAtelier />} />
        <Route path="/heures" element={<Pointage ordinateur />} />
        <Route path="/equipe" element={<Equipe ordinateur />} />
        <Route path="/profil/:id" element={<PageMembre ordinateur />} />
        <Route path="/fiche/:id" element={<FicheDesk />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </DeskLayout>
  );
}

export default function App() {
  const ordinateur = useOrdinateur();
  const { pret, connecte, moi } = useStore();
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  if (!pret) return null;
  if (!connecte) return <Connexion />;
  return (
    <>
      {ordinateur ? <Ordinateur key={moi.id} /> : <Telephone key={moi.id} />}
      <FinAnimation />
    </>
  );
}
