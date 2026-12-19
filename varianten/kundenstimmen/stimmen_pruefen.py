"""Prüft Kundenstimmen in assets/data/cms.json gegen die Regeln (DATENSTRUKTUR.md, CMS-SPEC.md, ENGLISCH.md)
und die gebaute Seite auf Sterne-Markup. Aufruf im Repo-Hauptordner: python3 varianten/kundenstimmen/stimmen_pruefen.py
Ausgabe: Liste der Verstösse, Exit-Code 1 bei Fehlern. Ändert nichts."""
import glob, json, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
cms = json.load(open(os.path.join(R, 'assets/data/cms.json'), encoding='utf-8'))
PFLICHT = {'zitat': ('text', 'name', 'funktion', 'organisation'), 'sach': ('text', 'funktion', 'organisation'), 'auskunft': ('organisation',)}
fehler = []
for bereich in ('projekte', 'neu'):
    for pid, c in (cms.get(bereich) or {}).items():
        st = c.get('stimme')
        if not st: continue
        f = lambda m: fehler.append(f'{pid}: {m}')
        typ = st.get('typ')
        if typ not in PFLICHT: f(f'Typ «{typ}» unbekannt'); continue
        if st.get('einwilligung') is not True: f('ohne Einwilligung gespeichert (öffentliches Repo – Entwürfe nicht ablegen)')
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(st.get('freigabe', ''))): f('Freigabedatum fehlt oder nicht JJJJ-MM-TT')
        for k in PFLICHT[typ]:
            if not str(st.get(k, '')).strip(): f(f'Pflichtfeld «{k}» fehlt')
        if st.get('en_status') not in ('freigegeben', 'keine', 'ausblenden'): f('en_status fehlt')
        if st.get('en_status') == 'freigegeben' and not st.get('text_en') and typ != 'auskunft': f('englische Freigabe ohne text_en')
        if st.get('foto') and not os.path.exists(os.path.join(R, st['foto'])): f(f'Foto fehlt: {st["foto"]}')
        if typ == 'auskunft' and st.get('auswahl'): f('Referenzauskunft gehört nicht in die Auswahl')
        if len(str(st.get('text', ''))) > 400: f('Wortlaut über 400 Zeichen – kürzen nur mit erneuter Freigabe')
for html in glob.glob(os.path.join(R, '**', '*.html'), recursive=True):
    t = open(html, encoding='utf-8', errors='ignore').read()
    if re.search(r'AggregateRating|"ratingValue"|reviewRating', t): fehler.append(f'{os.path.relpath(html, R)}: Sterne-/Bewertungs-Markup gefunden')
print('\n'.join(fehler) or 'Kundenstimmen: alles in Ordnung')
sys.exit(1 if fehler else 0)
