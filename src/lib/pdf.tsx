import { Circle, Document, Font, Image, Page, Path, pdf, StyleSheet, Svg, Text, View } from '@react-pdf/renderer';
import { LOGO } from '../components/Logo';
import cg500 from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff?url';
import cg600 from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff?url';
import cgItal from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff?url';
import mr400 from '@fontsource/manrope/files/manrope-latin-400-normal.woff?url';
import mr600 from '@fontsource/manrope/files/manrope-latin-600-normal.woff?url';
import mr700 from '@fontsource/manrope/files/manrope-latin-700-normal.woff?url';
import type { ContenuFiche } from './fiche';

Font.register({
  family: 'Cormorant',
  fonts: [
    { src: cg500, fontWeight: 500 },
    { src: cg600, fontWeight: 600 },
    { src: cgItal, fontWeight: 500, fontStyle: 'italic' },
  ],
});
Font.register({
  family: 'Manrope',
  fonts: [
    { src: mr400, fontWeight: 400 },
    { src: mr600, fontWeight: 600 },
    { src: mr700, fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((w) => [w]);

const C = { bordeaux: '#6E1A2B', profond: '#4A0F1C', or: '#B08D57', orFonce: '#7A5C2E', gris: '#6B5E5A', grisF: '#4A3F3B', filet: '#EEE5D8', noir: '#1A1416' };

const s = StyleSheet.create({
  page: { fontFamily: 'Manrope', fontSize: 10, color: C.noir, padding: 40, paddingTop: 0, backgroundColor: '#FFFDF9' },
  bande: { height: 5, backgroundColor: C.bordeaux, marginHorizontal: -40, marginBottom: 32 },
  entete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  logo: { fontFamily: 'Cormorant', fontStyle: 'italic', fontSize: 34, color: C.bordeaux, lineHeight: 1 },
  marque: { fontSize: 7, letterSpacing: 2, textTransform: 'uppercase', color: C.gris, marginTop: 4 },
  meta: { fontSize: 9, color: C.gris, textAlign: 'right', lineHeight: 1.6 },
  metaFort: { color: C.noir, fontWeight: 600 },
  filetOr: { height: 1, backgroundColor: C.or, opacity: 0.5, marginVertical: 18 },
  titre: { fontFamily: 'Cormorant', fontSize: 32, fontWeight: 500 },
  sousTitre: { fontSize: 10, color: C.gris, marginTop: 4 },
  photos: { flexDirection: 'row', gap: 10, marginTop: 18 },
  photoBloc: { flex: 1 },
  photo: { height: 190, borderRadius: 3, objectFit: 'cover' },
  photoVide: { height: 190, borderRadius: 3, backgroundColor: '#EFE5D6', alignItems: 'center', justifyContent: 'center' },
  legende: { fontSize: 8, color: C.gris, marginTop: 5 },
  colonnes: { flexDirection: 'row', gap: 28, marginTop: 22 },
  col: { flex: 1 },
  rubrique: { fontSize: 7.5, letterSpacing: 1.6, textTransform: 'uppercase', color: C.orFonce, marginBottom: 8 },
  ligne: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.filet },
  pastille: { width: 7, height: 7, borderRadius: 4, marginRight: 6, marginTop: 2 },
  fort: { fontWeight: 700 },
  petit: { fontSize: 8, color: C.gris, marginTop: 2 },
  barreFond: { height: 4, borderRadius: 2, backgroundColor: '#F1E9DD', marginTop: 3, marginBottom: 6 },
  notes: { fontSize: 10, lineHeight: 1.6, color: C.grisF },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 24, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.or },
  totalLbl: { fontSize: 8, letterSpacing: 1.6, textTransform: 'uppercase', color: C.orFonce },
  totalVal: { fontFamily: 'Cormorant', fontSize: 36, fontWeight: 600, color: C.profond, lineHeight: 1 },
  pied: { position: 'absolute', bottom: 24, left: 40, right: 40, fontSize: 7, color: C.gris, textAlign: 'center' },
});

function FichePdf({ f }: { f: ContenuFiche }) {
  const max = Math.max(1, ...f.temps.map((t) => t.minutes));
  return (
    <Document title={`Fiche ${f.reference} — ${f.nom}`} author="Origine Joaillier" language="fr">
      <Page size="A4" style={s.page}>
        <View style={s.bande} />
        <View style={s.entete}>
          <View>
            <Svg viewBox="0 0 100 100" style={{ width: 52, height: 52, marginLeft: -6 }}>
              <Path d={LOGO.o} fill={C.bordeaux} fillRule="evenodd" />
              <Path d={LOGO.j} fill={C.bordeaux} />
              <Path d={LOGO.empattement} stroke={C.bordeaux} strokeWidth={2.3} fill="none" strokeLinecap="round" />
              <Circle cx={LOGO.goutte.cx} cy={LOGO.goutte.cy} r={LOGO.goutte.r} fill={C.bordeaux} />
            </Svg>
            <Text style={s.marque}>Origine Joaillier · Fiche de travail</Text>
          </View>
          <View>
            <Text style={s.meta}>
              Référence <Text style={s.metaFort}>{f.reference}</Text>
            </Text>
            <Text style={s.meta}>Ouverte le {f.ouverteLe}</Text>
            {f.termineeLe && <Text style={s.meta}>Terminée le {f.termineeLe}</Text>}
          </View>
        </View>
        <View style={s.filetOr} />
        <Text style={s.titre}>{f.nom}</Text>
        <Text style={s.sousTitre}>
          {f.type} · {f.client} · {f.travail}{f.livraison ? ` · ${f.livraison}` : ''} · fiche de {f.auteur}
        </Text>

        <View style={s.photos}>
          {(['avant', 'apres'] as const).map((m) => {
            const src = m === 'avant' ? f.photoAvant : f.photoApres;
            return (
              <View key={m} style={s.photoBloc}>
                {src ? (
                  <Image src={src} style={s.photo} />
                ) : (
                  <View style={s.photoVide}>
                    <Text style={{ fontSize: 8, color: C.gris }}>Pas de photo</Text>
                  </View>
                )}
                <Text style={s.legende}>{m === 'avant' ? 'Avant' : 'Après'}</Text>
              </View>
            );
          })}
        </View>

        <View style={s.colonnes}>
          <View style={s.col}>
            <Text style={s.rubrique}>Métaux · poids final</Text>
            {f.metaux.length === 0 && <Text style={s.petit}>Aucun métal renseigné.</Text>}
            {f.metaux.map((m, i) => (
              <View key={i} style={s.ligne}>
                <View style={{ flexDirection: 'row' }}>
                  <View style={[s.pastille, { backgroundColor: m.couleur }]} />
                  <Text>{m.label}</Text>
                </View>
                <Text style={s.fort}>{m.poids}</Text>
              </View>
            ))}
            <Text style={[s.rubrique, { marginTop: 16 }]}>Pierres</Text>
            {f.pierres.length === 0 && <Text style={s.petit}>Aucune pierre.</Text>}
            {f.pierres.map((p, i) => (
              <View key={i} style={{ marginBottom: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text>{p.label}</Text>
                  <Text style={s.fort}>{p.detail}</Text>
                </View>
                <Text style={s.petit}>{p.fournie}</Text>
              </View>
            ))}
          </View>
          <View style={s.col}>
            <Text style={s.rubrique}>Temps par personne</Text>
            {f.temps.length === 0 && <Text style={s.petit}>Aucune heure notée.</Text>}
            {f.temps.map((t, i) => (
              <View key={i}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text>{t.nom}</Text>
                  <Text style={s.fort}>{t.duree}</Text>
                </View>
                <View style={s.barreFond}>
                  <View style={{ height: 4, borderRadius: 2, width: `${(t.minutes / max) * 100}%`, backgroundColor: t.couleur }} />
                </View>
              </View>
            ))}
          </View>
        </View>

        {f.notes ? (
          <View style={{ marginTop: 18 }}>
            <Text style={s.rubrique}>Notes</Text>
            <Text style={s.notes}>{f.notes}</Text>
          </View>
        ) : null}

        <View style={s.total}>
          <Text style={s.totalLbl}>Temps total</Text>
          <Text style={s.totalVal}>{f.total}</Text>
        </View>
        <Text style={s.pied} fixed>
          Origine Joaillier · {f.reference} · {f.nom} · {f.client}
        </Text>
      </Page>
    </Document>
  );
}

export function genererPdf(f: ContenuFiche): Promise<Blob> {
  return pdf(<FichePdf f={f} />).toBlob();
}
