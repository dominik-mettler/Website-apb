# Schweizer Typografie und Korrekturen für deutsche Projekttexte (genutzt von projekte_einbauen.py und englisch.py)
import re

# Trennstriche aus dem Zeilenumbruch der alten Website entfernen (bewusst explizite Liste)
TRENN = ['drin-genden', 'Aussen-hülle', 'über-hohen', 'wel-ches', 'unter-streicht', 'unter-irdische', 'son-dern',
         'hochrecht-eckigen', 'grundle-gend', 'be-stückt', 'Strassen-fassade', 'Photovoltaikan-lage', 'Naturschutzge-biet',
         'Morä-nenwalls', 'Massiv-bau', 'Lochble-che', 'Lehrer-zimmers', 'Fassa-denkonstruktion', 'Far-bimpulse',
         'Beleuchtungsstär-ke', 'Bau-körper', 'Bastel-raum', 'Aluminiumpa-neel']
FIX = [('Pfäiffikon', 'Pfäffikon'), ('Planerwahl. 1. Rang', 'Planerwahl 1. Rang'), ('St.Katharina', 'St. Katharina'),
       ('Pirmin Jung Ing. für', 'Pirmin Jung Ingenieure für'), ('PIRMIN JUNG Ingenieure', 'Pirmin Jung Ingenieure'),
       ('Römisch - Katholische', 'Römisch-Katholische'), ('Aufenthalts - und', 'Aufenthalts- und'),
       ('im Ergeschoss', 'im Erdgeschoss'), ('Kindergrippe', 'Kinderkrippe'), ('Schwezenbach', 'Schwerzenbach'),
       ('Erw.:1', 'Erw.: 1'), ('Mio Fr.', 'Mio. Fr.'), ('BKP-2', 'BKP 2'), ('Kat. Pfarrei', 'Kath. Pfarrei'),
       ('z.B.', 'z. B.'), ('Pavillion', 'Pavillon')]
MON = 'Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember'
# Zeiträume mit Gedankenstrich; Masse mit Leerschlag
BIS = [(r'\b((?:19|20)\d\d|\d\d/(?:19|20)\d\d) ?- ?(?=(?:%s|Herbst|Frühling|Anfang)\b|(?:19|20)\d\d|\d\d/(?:19|20)\d\d)' % MON, r'\1 – '),
       (r'\b(%s) ?- ?(?=(?:%s)\b)' % (MON, MON), r'\1 – '),
       (r'(\d) ?qm\b', r'\1 m²'), (r'(?<=\d)(?=m[²³])', ' ')]

def text(o, de=True):
    for w in TRENN: o = o.replace(w, w.replace('-', ''))
    for a, b in FIX: o = o.replace(a, b)
    o = re.sub(r'Mio\. Fr(?![.\w])', 'Mio. Fr.', o)
    o = re.sub(r'BKP (\d)-(\d)', r'BKP \1–\2', o)
    o = re.sub(r'(?<![A-Za-z])m([23])(?![\w])', lambda m: 'm²' if m.group(1) == '2' else 'm³', o)
    o = re.sub(r"(?<![\d'.,])(\d{1,3})(\d{3})(?= ?m[²³])", r"\1'\2", o)
    for a, b in BIS: o = re.sub(a, b, o)
    o = o.replace(' - ', ' – ')
    if de:
        o = o.replace('ß', 'ss')
        o = re.sub(r'"([^"<>]+)"', r'«\1»', o)
    return o
