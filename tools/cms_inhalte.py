"""Meldungen («Aktuell»), Stellen und Lehrstelle: aus dem CMS (assets/data/cms.json), sonst aus den bisherigen Quellen.

Gemeinsam genutzt von build.py (Seiten), englisch.py (Übersetzung) und cms_uebersetzen.py (DeepL).
- cms.json «aktuell»: Liste wie content/aktuell.py; «bild» ohne Dateiendung = im CMS hochgeladen (Web-Grössen erzeugt projekte_einbauen.py)
- cms.json «stellen»: {"liste": [...], "lehre": {"beginn": "JJJJ-MM", "gespraeche": ["JJJJ-MM", "JJJJ-MM"]}}
- cms.json «en_texte»: {deutsch: englisch} für Texte aus diesen Bereichen (DeepL, im CMS korrigierbar)
"""
import json, os, re

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MON_DE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
ARTEN = {'Projekt': 'Project', 'Fertigstellung': 'Completion', 'Baubeginn': 'Construction start', 'Wettbewerb': 'Competition',
         'Auszeichnung': 'Award', 'Büro': 'Office', 'Karriere': 'Careers'}
FEST_EN = {'Offene Stelle': 'Open position',
           'Wir besetzen zurzeit die offenen Stellen unten – Initiativbewerbungen nehmen wir jederzeit gerne entgegen.':
           'We are currently filling the open positions below – speculative applications are always welcome.'}
# Stellentexte, seit die Punkt-Zeilen der alten Website entfernt sind (geprüftes Englisch aus content/en/seiten.py übernommen)
_ARCH = 'Sie verfügen über ein abgeschlossenes Architekturstudium ETH/FH und über eine mehrjährige Berufserfahrung in der Projektbearbeitung in einem Schweizer Architekturbüro. Sie können selbständig und strukturiert arbeiten, unsere Projekte unter architektonischen und technischen Vorgaben kosten- und termingerecht leiten und gegenüber der Bauherrschaft und allen Projektbeteiligten vertreten.'
_ARCH_EN = 'You hold a degree in architecture from an ETH or a university of applied sciences (FH) and have several years of professional experience in project work at a Swiss architecture practice. You work independently and in a structured way, can manage our projects within architectural and technical requirements, on budget and on schedule, and represent them to the client and all project partners.'
STELLEN_EN = {
    'Projektleiter / Projektleiterin': 'Project manager', 'Junior Projektleiter / Projektleiterin': 'Junior project manager',
    'Architekt / Architektin': 'Architect', 'Techniker / Technikerin': 'Building technician', 'Zeichner / Zeichnerin': 'Architectural draughtsperson',
    'Wir suchen eine Persönlichkeit mit vielseitiger Erfahrung und Fachwissen in den Leistungsphasen Projektierung, Ausschreibung und Realisierung. ' + _ARCH + ' Arbeitspensum 80–100 %.':
        'We are looking for someone with broad experience and expertise in the design, tendering and construction stages. ' + _ARCH_EN + ' Workload 80–100%.',
    'Wir suchen eine Persönlichkeit mit vielseitiger Erfahrung und Fachwissen in den Leistungsphasen Projektierung, Ausschreibung und Realisierung. ' + _ARCH + ' Arbeitspensum 60–100 %.':
        'We are looking for someone with broad experience and expertise in the design, tendering and construction stages. ' + _ARCH_EN + ' Workload 60–100%.',
    'Techniker/-in Hochbau HF mit vielseitiger Erfahrung in den Leistungsphasen Projektierung, Ausschreibung und Realisierung. Sie verfügen über eine abgeschlossene Berufslehre als Hochbauzeichner(in), eine Weiterbildung als Techniker(in) Hochbau und über eine mehrjährige Berufserfahrung in der Projektbearbeitung in einem Schweizer Architekturbüro und können unsere Projekte selbständig und strukturiert ausarbeiten, im Detail vertiefen und mit den am Bau Beteiligten abstimmen und umsetzen. Arbeitspensum 60–100 %.':
        'Building technician HF with broad experience in the design, tendering and construction stages. You have completed an apprenticeship as an architectural draughtsperson, further training as a building technician and have several years of professional experience in project work at a Swiss architecture practice. You can develop our projects independently and in a structured way, work them out in detail, and coordinate and implement them with everyone involved in the construction. Workload 60–100%.',
    'Zeichner/-in Fachrichtung Architektur mit vielseitiger Erfahrung in den Leistungsphasen Projektierung, Ausschreibung und Realisierung. Sie verfügen über eine abgeschlossene Berufslehre als Zeichner(in), Fachrichtung Architektur, und über eine mehrjährige Berufserfahrung in der Projektbearbeitung in einem Schweizer Architekturbüro und können unsere Projekte selbständig und strukturiert ausarbeiten, im Detail vertiefen und mit den am Bau Beteiligten abstimmen und umsetzen. Arbeitspensum 60–100 %.':
        'Architectural draughtsperson with broad experience in the design, tendering and construction stages. You have completed an apprenticeship as an architectural draughtsperson and have several years of professional experience in project work at a Swiss architecture practice. You can develop our projects independently and in a structured way, work them out in detail, and coordinate and implement them with everyone involved in the construction. Workload 60–100%.',
}
FEST_EN.update(STELLEN_EN)
LEHRE_STD = {'beginn': '2028-08', 'gespraeche': ['2027-07', '2027-09']}
ORDER = [('projektleiter-in', 'Projektleiter/-in'), ('junior-projektleiter-in', 'Junior Projektleiter/-in'), ('architekt-in', 'Architekt/-in'),
         ('bauleiter-in', 'Bauleiter/-in'), ('techniker-in', 'Techniker/-in'), ('zeichner-in', 'Zeichner/-in'), ('administration', 'Administration')]


def cms():
    p = os.path.join(R, 'assets/data/cms.json')
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}


def aktuell_std():
    g = {}; exec(open(os.path.join(R, 'content/aktuell.py'), encoding='utf-8').read(), g); return g['AKTUELL']


def aktuell(c=None):
    c = cms() if c is None else c
    a = c['aktuell'] if isinstance(c.get('aktuell'), list) else aktuell_std()
    a = [{k: v for k, v in n.items() if k != 'id' and v not in ('', None)} for n in a if not n.get('aus') and n.get('titel') and re.match(r'^\d{4}-\d{2}$', n.get('datum', ''))]
    return sorted(a, key=lambda n: n['datum'], reverse=True)


def _job_parts(L):
    L = [x for x in L if x.strip(' .')]   # Leerzeilen «.» aus der alten Website
    title = L[0].replace(' /// ', ' / ')
    pensum = re.sub(r'(?i)arbeitspensum\s*', '', L[1]).strip()
    rest = L[2:]; sub = None
    if not rest[0].lower().startswith('mit '): sub = rest[0]; rest = rest[1:]
    txt = re.sub(r'\s+', ' ', ' '.join(rest)).replace('- und', '-und').replace('kosten-und', 'kosten- und')
    txt = re.sub(r'\s*Idealalter \d+-\d+ Jahre,\s*', ' ', txt)   # Altersangaben bewusst entfernt
    ref = re.search(r'(HP-[A-Z]+-\d+)', txt).group(1)
    s = [x.strip() for x in re.split(r'(?=Wir sind keine Planfabrik)|(?=Wir bieten Ihnen)|(?=Fühlen Sie sich angesprochen\?)|(?=Gerne erwarten wir)', txt) if x.strip()]
    return title, pensum, sub, s, ref


def stellen_std():
    jobs = json.load(open(os.path.join(R, 'tools/jobs.json'), encoding='utf-8'))
    out = []
    for slug, label in ORDER:
        title, pensum, sub, s, ref = _job_parts(jobs[slug])
        profile = (sub + ' ' if sub else '') + s[0]
        erst = 'Wir suchen eine Persönlichkeit ' + profile if profile.lower().startswith('mit ') else profile[0].upper() + profile[1:]
        out.append({'id': slug, 'label': label, 'titel': title, 'pensum': pensum, 'ref': ref, 'kontakt': 'Pia Kiebel', 'offen': False, 'abschnitte': [erst] + s[1:]})
    return out


def stellen(c=None):
    c = cms() if c is None else c
    st = c.get('stellen') or {}
    liste = st['liste'] if isinstance(st.get('liste'), list) else stellen_std()
    lehre = dict(LEHRE_STD, **(st.get('lehre') or {}))
    liste = [j for j in liste if not j.get('aus') and j.get('label')]
    for j in liste:
        j['abschnitte'] = [x for x in j.get('abschnitte', []) if x.strip()]
        j.setdefault('titel', j['label']); j.setdefault('id', re.sub(r'[^a-z0-9]+', '-', j['label'].lower()).strip('-'))
    return liste, lehre


def mon(d, en=False):
    y, m = d.split('-'); return (MON_EN if en else MON_DE)[int(m) - 1] + ' ' + y


def gespraeche(g, en=False):
    (y1, m1), (y2, m2) = [map(int, x.split('-')) for x in g]
    ms = [(MON_EN if en else MON_DE)[(m1 - 1 + i) % 12] for i in range(max(0, (y2 * 12 + m2) - (y1 * 12 + m1)) + 1)]
    if en: t = ms[0] if len(ms) == 1 else ', '.join(ms[:-1]) + ' or ' + ms[-1]
    else: t = '/'.join(ms)
    return t + ' ' + str(y2)


def lehre_ersatz(lehre):
    """[(deutsch alt, deutsch neu, englisch alt, englisch neu)] für die Textstellen mit Lehrbeginn und Gesprächszeitraum."""
    s = LEHRE_STD
    return [(mon(s['beginn']), mon(lehre['beginn']), mon(s['beginn'], True), mon(lehre['beginn'], True)),
            (gespraeche(s['gespraeche']), gespraeche(lehre['gespraeche']), gespraeche(s['gespraeche'], True), gespraeche(lehre['gespraeche'], True))]


# ---------------------------------------------------------------- Büro: Team, Kontakt; Startseite: Kennzahlen
TEAM_STD = [('pia-kiebel', 'Pia Kiebel', 'Dipl. Architektin TH SIA REG. A', 'Inhaberin – Planung, Bauleitung'),
            ('thomas-schinkhof', 'Thomas Schinkhof', 'Dipl. Architekt TH SIA REG. A', 'Inhaber – Planung, Bauleitung'),
            ('andrea-abegg', 'Andrea Abegg', 'Dipl. Architektin FH', 'Planung'),
            ('maike-brasse', 'Maike Brasse', 'Dipl. Architektin TH', 'Planung, Bauleitung'),
            ('daniel-dammann', 'Daniel Dammann', 'Hochbauzeichner', 'Planung, Bauleitung'),
            ('laura-keller', 'Laura Keller', 'Lernende Zeichnerin Architektur', 'Planung'),
            ('dominik-mettler', 'Dominik Mettler', 'Bachelor of Arts in Architektur', 'Planung'),
            ('claudia-wintsch', 'Claudia Wintsch', 'Dipl. Architektin FH', 'Planung')]
def team_std(): return [{'id': t[0], 'name': t[1], 'ausbildung': t[2], 'funktion': t[3], 'bild': 'assets/img/team/' + t[0]} for t in TEAM_STD]
def team(c=None):
    """[(bild ohne Endung, Name, Ausbildung, Funktion)] – aus dem CMS oder der bisherige Stand."""
    c = cms() if c is None else c
    L = (c.get('buero') or {}).get('team') or team_std()
    ok = lambda b: bool(re.fullmatch(r'assets/img/(team|cms/team)/[a-z0-9-]+', b or ''))
    return [((m['bild'] if ok(m.get('bild')) else 'assets/img/team/platzhalter'), m['name'].strip(), (m.get('ausbildung') or '').strip(), (m.get('funktion') or '').strip())
            for m in L if not m.get('aus') and (m.get('name') or '').strip()]

KENNZAHLEN_STD = [[1996, '', 'gegründet von Peter Brader, seit 2011 im Besitz von Pia Kiebel und Thomas Schinkhof'],
                  [100, '+', 'realisierte Projekte aus dem öffentlichen und privaten Sektor'],
                  [200, 'Mio. Fr.', 'geplante und beaufsichtigte Handwerkerleistungen'],
                  [10, '+', 'Schulhaus- und Kindergartenprojekte']]
def kennzahlen(c=None):
    c = cms() if c is None else c
    L = (c.get('startseite') or {}).get('kennzahlen') or KENNZAHLEN_STD
    out = []
    for k in L:
        try: n = int(k[0])
        except (TypeError, ValueError): continue
        if 0 <= n < 1000000 and str(k[2] or '').strip(): out.append([n, str(k[1] or '').strip(), str(k[2]).strip()])
    return out[:6] or KENNZAHLEN_STD

KONTAKT_STD = {'telefon': '+41 44 944 60 80', 'fax': '+41 44 944 60 81', 'email': 'info@apb-architekten.ch'}
def _nummer(v):
    d = re.sub(r'\D', '', v or '')
    if d.startswith('0041'): d = d[4:]
    elif d.startswith('41') and len(d) == 11: d = d[2:]
    elif d.startswith('0'): d = d[1:]
    return d if re.fullmatch(r'[1-9]\d{8}', d) else None
def _formen(d):   # 449446080 -> Schreibweisen auf der Seite
    a, b, c_, e = d[:2], d[2:5], d[5:7], d[7:]
    return ['+41 (0)%s %s %s %s' % (a, b, c_, e), '+41 %s %s %s %s' % (a, b, c_, e), '+41' + d]
def kontakt_paare(c=None):
    """Ersetzungen (alt, neu) für Telefon, Fax und E-Mail – leer, solange nichts geändert ist."""
    c = cms() if c is None else c
    k = (c.get('buero') or {}).get('kontakt') or {}
    paare = []
    for f in ('telefon', 'fax'):
        alt, neu = _nummer(KONTAKT_STD[f]), _nummer(k.get(f))
        if neu and neu != alt: paare += list(zip(_formen(alt), _formen(neu)))
    m = (k.get('email') or '').strip()
    if re.fullmatch(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}', m) and m != KONTAKT_STD['email']: paare.append((KONTAKT_STD['email'], m))
    return paare
def kontakt_ersetzen(text, paare=None):
    for a, b in (kontakt_paare() if paare is None else paare): text = text.replace(a, b)
    return text

def texte_de(c=None):
    """Alle deutschen Texte aus Meldungen und Stellen, die übersetzt werden müssen (Feste Begriffe ausgenommen)."""
    c = cms() if c is None else c
    t = []
    for n in aktuell(c): t += [n.get('titel'), n.get('text'), n.get('linktext')]
    liste, _ = stellen(c)
    for j in liste: t += [j['label'], j['titel'], j.get('pensum')] + j['abschnitte']
    if (c.get('buero') or {}).get('team'):
        for m in team(c): t += [m[2], m[3]]
    if (c.get('startseite') or {}).get('kennzahlen'):
        for k in kennzahlen(c): t += [k[1], k[2]]
    return [re.sub(r'\s+', ' ', x).strip() for x in t if x and re.search(r'[A-Za-zÄÖÜäöü]{3,}', x) and x not in ARTEN and x not in FEST_EN]


def en_woerterbuch(c=None):
    """Zusätzliche Einträge fürs Wörterbuch der englischen Seite."""
    c = cms() if c is None else c
    w = dict(ARTEN); w.update(FEST_EN); w.update(c.get('en_texte') or {})
    for m in team(c): w.setdefault(m[1], m[1]); w.setdefault('Portrait ' + m[1], 'Portrait ' + m[1])   # Namen bleiben
    return w
