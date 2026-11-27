import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { ICoche, IFermer } from './Icons';

type Msg = { id: number; texte: ReactNode; erreur?: boolean };
const Ctx = createContext<(texte: ReactNode, erreur?: boolean) => void>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const n = useRef(0);
  const afficher = useCallback((texte: ReactNode, erreur = false) => {
    const id = ++n.current;
    setMsgs((m) => [...m.slice(-2), { id, texte, erreur }]);
    setTimeout(() => setMsgs((m) => m.filter((x) => x.id !== id)), erreur ? 5000 : 3200);
  }, []);
  return (
    <Ctx.Provider value={afficher}>
      {children}
      <div className="toast-zone" aria-live="polite">
        {msgs.map((m) => (
          <div key={m.id} className={`toast oj-toast${m.erreur ? ' erreur' : ''}`} role="status" style={{ marginTop: 8 }}>
            <span className="coche">{m.erreur ? <IFermer size={13} /> : <ICoche size={14} style={{ color: 'var(--noir)' }} />}</span>
            <span>{m.texte}</span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);

/** Exécute une action du store et affiche le refus éventuel. */
export function useAction() {
  const toast = useToast();
  return useCallback(
    <T,>(f: () => T, succes?: ReactNode): T | undefined => {
      try {
        const r = f();
        if (succes) toast(succes);
        return r;
      } catch (e) {
        toast((e as Error).message, true);
        return undefined;
      }
    },
    [toast]
  );
}
