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
       ('Erw.:1', 'Erw.: 1')]

def text(o, de=True):
    for w in TRENN: o = o.replace(w, w.replace('-', ''))
    for a, b in FIX: o = o.replace(a, b)
    o = re.sub(r'Mio\. Fr(?![.\w])', 'Mio. Fr.', o)
    o = re.sub(r'BKP (\d)-(\d)', r'BKP \1–\2', o)
    o = re.sub(r'(?<![A-Za-z])m([23])(?![\w])', lambda m: 'm²' if m.group(1) == '2' else 'm³', o)
    o = re.sub(r"(?<![\d'.,])(\d{1,3})(\d{3})(?= ?m[²³])", r"\1'\2", o)
    o = o.replace(' - ', ' – ')
    if de:
        o = o.replace('ß', 'ss')
        o = re.sub(r'"([^"<>]+)"', r'«\1»', o)
    return o
