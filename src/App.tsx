import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './data/store';
import Pointage from './screens/Pointage';
import Accueil from './screens/mobile/Accueil';
import Calendrier from './screens/mobile/Calendrier';
import Fiche from './screens/mobile/Fiche';
import { AEnvoyer, AtelierCollegues, Fiches } from './screens/mobile/Listes';
import Partage from './screens/mobile/Partage';
import Atelier from './screens/desktop/Atelier';
import CalendrierAtelier from './screens/desktop/CalendrierAtelier';
import FicheDesk from './screens/desktop/FicheDesk';
import { DeskLayout } from './screens/desktop/Layout';
import Patron from './screens/desktop/Patron';
import { Monogramme } from './components/Bits';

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

function Telephone() {
  const { moi } = useStore();
  if (moi.role === 'patron') {
    // Le patron consulte le tableau de bord, aussi sur téléphone.
    return (
      <div style={{ padding: '22px 16px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <Routes>
          <Route path="/" element={<><EntetePatronMobile /><Patron /></>} />
          <Route path="/fiches" element={<><EntetePatronMobile /><Patron ongletInitial="fin" /></>} />
          <Route path="/calendrier" element={<><EntetePatronMobile /><CalendrierAtelier /></>} />
          <Route path="/fiche/:id" element={<FicheDesk />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    );
  }
  return (
    <Routes>
      <Route path="/" element={<Accueil />} />
      <Route path="/heures" element={<Pointage />} />
      <Route path="/calendrier" element={<Calendrier />} />
      <Route path="/fiches" element={<Fiches />} />
      <Route path="/envoyer" element={<AEnvoyer />} />
      <Route path="/atelier" element={<AtelierCollegues />} />
      <Route path="/fiche/:id" element={<Fiche />} />
      <Route path="/fiche/:id/envoyer" element={<Partage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function EntetePatronMobile() {
  const { changerUtilisateur } = useStore();
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Monogramme size={40} />
        <span className="serif" style={{ fontSize: 17, fontWeight: 600 }}>Origine Joaillier · Direction</span>
      </div>
      <button className="btn-text" onClick={() => changerUtilisateur('camille')}>Changer</button>
    </div>
  );
}

function Ordinateur() {
  const { moi } = useStore();
  const patron = moi.role === 'patron';
  return (
    <DeskLayout>
      <Routes>
        <Route path="/" element={patron ? <Patron /> : <Atelier />} />
        <Route path="/fiches" element={patron ? <Patron ongletInitial="fin" /> : <Patron mode="mes" />} />
        <Route path="/atelier" element={patron ? <Navigate to="/" replace /> : <Patron mode="atelier" />} />
        <Route path="/calendrier" element={patron ? <CalendrierAtelier /> : <CalendrierAtelier />} />
        <Route path="/heures" element={patron ? <Navigate to="/" replace /> : <Pointage ordinateur />} />
        <Route path="/envoyer" element={<Navigate to="/fiches" replace />} />
        <Route path="/fiche/:id" element={<FicheDesk />} />
        <Route path="/fiche/:id/envoyer" element={<FicheDesk />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </DeskLayout>
  );
}

export default function App() {
  const ordinateur = useOrdinateur();
  const { pret } = useStore();
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  if (!pret) return null;
  return ordinateur ? <Ordinateur /> : <Telephone />;
}
