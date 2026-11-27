/** Bascule entre mon calendrier et le calendrier commun de l'atelier. */
export function VueCalendrier({ commun, setCommun }: { commun: boolean; setCommun: (v: boolean) => void }) {
  return (
    <div className="seg" role="tablist" aria-label="Calendrier" style={{ gridTemplateColumns: '1fr 1fr' }}>
      <button role="tab" aria-selected={!commun} onClick={() => setCommun(false)}>Mon calendrier</button>
      <button role="tab" aria-selected={commun} onClick={() => setCommun(true)}>Atelier</button>
    </div>
  );
}
