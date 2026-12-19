"""Situationsplan aus der amtlichen Vermessung für Projekte ohne apb-Situationsplan.

Ersetzt die alten Lagegrafiken der früheren Website (letztes Galeriebild: Projekt als achsparalleles rotes Rechteck,
treppiger Ausschnitt). Daten: geodienste.ch WFS LCSF (Gebäude, Strassen, Gewässer) in LV95.
Projektgebäude: EGID aus content/volumen.json; content/situation-auswahl.json {id: [EGID, ...]} ersetzt sie.
Ergebnis: assets/img/projects/<id>/situation.webp (2400×1600) und situation-s.webp, Darstellung wie die apb-Pläne
(weiss, Nachbarn grau, Projekt dunkel, Nordpfeil, Massstabsbalken mit Inter gesetzt).
projekte_einbauen.py nimmt das alte Galeriebild (ALT) heraus und hängt den Plan als «Situation» an.
Aufruf: python3 tools/situation_av.py [id ...]
"""
import json, math, os, ssl, sys, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFont

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt') if os.path.exists('/root/.ccr/ca-bundle.crt') else None
# Projekt -> Nummer des alten Galeriebilds (Lagegrafik der früheren Website)
ALT = {'313-gbw': 29, '308-mzu': 8, '292-mlw': 14, '289-mtf': 2, '281-mzv': 15, '278-seh': 10, '270-bsb': 8,
       '254-mad': 7, '241-mrn': 8, '180-mwu': 13, '304-sth': 11, '306-gzm': 6}
W, H, SS = 2400, 1600, 2
FONT = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'
PROJEKT = (20, 20, 20)

def get(u): return json.load(urllib.request.urlopen(u, context=CTX, timeout=90))

def wgs_lv95(lon, lat):                      # swisstopo-Näherungsformel (Genauigkeit ~1 m)
    p, l = (lat * 3600 - 169028.66) / 10000, (lon * 3600 - 26782.5) / 10000
    e = 2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l ** 3
    n = 1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p ** 3
    return e, n

def lcsf(e0, n0, e1, n1):
    q = {'SERVICE': 'WFS', 'VERSION': '2.0.0', 'REQUEST': 'GetFeature', 'TYPENAMES': 'ms:LCSF', 'SRSNAME': 'EPSG:2056',
         'BBOX': f'{e0},{n0},{e1},{n1},EPSG:2056', 'OUTPUTFORMAT': 'geojson', 'COUNT': '6000'}
    return get('https://geodienste.ch/db/av_0/deu?' + urllib.parse.urlencode(q))['features']

def ringe(geom):
    if geom['type'] == 'Polygon': return [geom['coordinates']]
    if geom['type'] == 'MultiPolygon': return geom['coordinates']
    return []

def gwr_punkt(egid):
    u = 'https://api3.geo.admin.ch/rest/services/api/MapServer/find?' + urllib.parse.urlencode(
        {'layer': 'ch.bfs.gebaeude_wohnungs_register', 'searchText': egid, 'searchField': 'egid', 'returnGeometry': 'true', 'contains': 'false', 'sr': '2056'})
    g = get(u)['results'][0]['geometry']; return g['x'], g['y']

# Gestaltungsvarianten (Grauwerte auf Weiss; die Website zeigt Pläne invertiert, hell auf dunkel)
STILE = {
    'A': dict(name='Linie', nb_fill=None, nb_line=(80, 80, 80), nb_w=1.6, str_w=1.0, wasser=(236, 236, 236), wald=(246, 246, 246), parz=None, schatten=None),
    'B': dict(name='Grauwert', nb_fill=(214, 214, 214), nb_line=(120, 120, 120), nb_w=1.2, str_w=1.0, wasser=(232, 232, 232), wald=(242, 242, 242), parz=None, schatten=(232, 232, 232)),
    'C': dict(name='Schwarzplan', nb_fill=(150, 150, 150), nb_line=None, nb_w=0, str_w=0, wasser=(226, 226, 226), wald=(240, 240, 240), parz=(214, 214, 214), schatten=None),
}
STIL = 'B'
RAND = 70

def resf(e0, n0, e1, n1):
    q = {'SERVICE': 'WFS', 'VERSION': '2.0.0', 'REQUEST': 'GetFeature', 'TYPENAMES': 'ms:RESF', 'SRSNAME': 'EPSG:2056',
         'BBOX': f'{e0},{n0},{e1},{n1},EPSG:2056', 'OUTPUTFORMAT': 'geojson', 'COUNT': '3000'}
    return get('https://geodienste.ch/db/av_0/deu?' + urllib.parse.urlencode(q))['features']

def innen(r, x, y):
    c = False
    for i in range(len(r)):
        (x1, y1), (x2, y2) = r[i - 1][:2], r[i][:2]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c

def strich(d, pts, farbe, w, an, aus):              # gestrichelte Linie entlang eines Rings
    pts = pts + pts[:1]; rest, zeichnen = an, True
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        L = math.hypot(x2 - x1, y2 - y1); t = 0
        while t < L:
            s = min(rest, L - t); a, b = t / L, (t + s) / L
            if zeichnen: d.line([(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a), (x1 + (x2 - x1) * b, y1 + (y2 - y1) * b)], fill=farbe, width=w)
            t += s; rest -= s
            if rest <= 0: zeichnen = not zeichnen; rest = an if zeichnen else aus

def zeichne(pid, egids, vol, auswahl, stil=None, ziel=None):
    S = STILE[stil or STIL]
    if auswahl:
        pt = [gwr_punkt(e) for e in egids]; e0, n0 = sum(p[0] for p in pt) / len(pt), sum(p[1] for p in pt) / len(pt)
        cs = [p for f in lcsf(e0 - 200, n0 - 200, e0 + 200, n0 + 200) if str(f['properties'].get('GWR_EGID') or '') in egids
              for rg in ringe(f['geometry']) for p in rg[0]]
    else: cs = [wgs_lv95(x, y) for t in vol for x, y in t['ring']]
    ce, cn = (min(c[0] for c in cs) + max(c[0] for c in cs)) / 2, (min(c[1] for c in cs) + max(c[1] for c in cs)) / 2
    ausd = max(max(c[0] for c in cs) - min(c[0] for c in cs), (max(c[1] for c in cs) - min(c[1] for c in cs)) * 1.5)
    breite = max(220, min(600, ausd * 4))            # Meter über die Bildbreite
    hoehe = breite * H / W
    bb = (ce - breite * .6, cn - hoehe * .6, ce + breite * .6, cn + hoehe * .6)
    feats, parz = lcsf(*bb), resf(*bb)
    hmap = {str(t.get('egid')): t.get('h', 9) for t in vol}
    k = W * SS / breite
    def px(pt): return ((pt[0] - ce) * k + W * SS / 2, (cn - pt[1]) * k + H * SS / 2)
    im = Image.new('RGB', (W * SS, H * SS), 'white'); d = ImageDraw.Draw(im)
    lw = lambda m: max(1, round(m * SS))
    geb = [(str(f['properties'].get('GWR_EGID') or ''), rg) for f in feats if f['properties'].get('Art') == 'Gebaeude' for rg in ringe(f['geometry'])]
    proj = [(e, rg) for e, rg in geb if e in egids]
    for f in feats:                                   # Flächen: Wald, Gewässer
        art = f['properties'].get('Art') or ''
        farbe = S['wasser'] if art.startswith('Gewaesser') or art == 'Wasserbecken' else S['wald'] if art in ('geschlossener_Wald', 'uebrige_bestockte') else None
        if farbe:
            for rg in ringe(f['geometry']): d.polygon([px(p) for p in rg[0]], fill=farbe)
    if S['parz']:
        for f in parz:
            for rg in ringe(f['geometry']): d.polygon([px(p) for p in rg[0]], outline=S['parz'], width=lw(0.8))
    if S['str_w']:
        for f in feats:
            if (f['properties'].get('Art') or '') in ('Strasse_Weg', 'Trottoir', 'Verkehrsinsel', 'Bahn'):
                for rg in ringe(f['geometry']): d.polygon([px(p) for p in rg[0]], outline=(165, 165, 165), width=lw(S['str_w']))
    if S['schatten']:                                 # Schlagschatten nach Südost, Länge aus der GWR-Höhe
        for e, rg in proj:
            h = hmap.get(e, 9) * 0.35
            for i in range(1, 13):
                o = h * i / 12; d.polygon([px((p[0] + o, p[1] - o)) for p in rg[0]], fill=S['schatten'])
    for e, rg in geb:
        if e in egids: continue
        d.polygon([px(p) for p in rg[0]], fill=S['nb_fill'], outline=S['nb_line'], width=lw(S['nb_w']) if S['nb_line'] else 0)
        for loch in rg[1:]: d.polygon([px(p) for p in loch], fill='white', outline=S['nb_line'], width=lw(S['nb_w']) if S['nb_line'] else 0)
    mitte = [(sum(p[0] for p in rg[0]) / len(rg[0]), sum(p[1] for p in rg[0]) / len(rg[0])) for e, rg in proj]
    for f in parz:                                    # Parzelle(n) des Projekts fein gestrichelt
        for rg in ringe(f['geometry']):
            if any(innen(rg[0], x, y) for x, y in mitte): strich(d, [px(p) for p in rg[0]], (40, 40, 40), lw(2.2), 9 * SS, 6 * SS)
    for e, rg in proj:
        d.polygon([px(p) for p in rg[0]], fill=PROJEKT, outline=PROJEKT, width=lw(2))
        for loch in rg[1:]: d.polygon([px(p) for p in loch], fill='white', outline=PROJEKT, width=lw(2))
    if not proj:                                       # ohne EGID-Treffer: Umriss aus volumen.json
        for t in vol: d.polygon([px(wgs_lv95(*p)) for p in t['ring']], fill=PROJEKT, outline=PROJEKT, width=lw(2))
    im = im.resize((W, H), Image.LANCZOS); d = ImageDraw.Draw(im)
    for r in ((0, 0, W, RAND), (0, H - RAND, W, H), (0, 0, RAND, H), (W - RAND, 0, W, H)): d.rectangle(r, fill='white')
    d.rectangle((RAND, RAND, W - RAND, H - RAND), outline=(60, 60, 60), width=2)
    fnt, ink = ImageFont.truetype(FONT, 52), (30, 30, 30)
    # Nordpfeil und Massstab in einem weissen Feld unten rechts (für 375 px gross genug)
    feld = next(s for s in (10, 20, 25, 50) if s * W / breite >= 90); fw = feld * W / breite
    x1, y1 = W - RAND - 60, H - RAND - 60
    bx = x1 - 170 - 2 * fw
    d.rectangle((bx - 50, y1 - 230, x1 + 20, H - RAND - 2), fill='white')
    for i in range(2):
        d.rectangle([bx + i * fw, y1 - 22, bx + (i + 1) * fw, y1], fill=ink if i == 0 else 'white', outline=ink, width=3)
    d.text((bx - d.textlength('0', font=fnt) / 2, y1 - 92), '0', font=fnt, fill=ink)
    z = '%d m' % (2 * feld); d.text((bx + 2 * fw - d.textlength(str(2 * feld), font=fnt) / 2, y1 - 92), z, font=fnt, fill=ink)
    ax = x1 - 40
    d.polygon([(ax, y1 - 200), (ax - 30, y1 - 40), (ax, y1 - 70)], fill=ink)
    d.polygon([(ax, y1 - 200), (ax + 30, y1 - 40), (ax, y1 - 70)], fill='white', outline=ink, width=3)
    d.text((ax - d.textlength('N', font=fnt) / 2, y1 - 30), 'N', font=fnt, fill=ink)
    if ziel: im.save(ziel); return {e for e, _ in proj}, round(breite)
    out = os.path.join(R, 'assets/img/projects', pid)
    im.save(os.path.join(out, 'situation.webp'), 'WEBP', quality=90, method=6)
    s = im.copy(); s.thumbnail((1200, 800), Image.LANCZOS); s.save(os.path.join(out, 'situation-s.webp'), 'WEBP', quality=88, method=6)
    return {e for e, _ in proj}, round(breite)

def main(ids):
    vol = json.load(open(os.path.join(R, 'content/volumen.json')))
    pf = os.path.join(R, 'content/situation-auswahl.json')
    extra = {k: v for k, v in (json.load(open(pf)).items() if os.path.exists(pf) else []) if not k.startswith('_')}
    for pid in ids or sorted(ALT):
        if pid not in vol: print('–', pid, 'kein Volumen'); continue
        egids = {str(e) for e in extra[pid]} if pid in extra else {str(t['egid']) for t in vol[pid] if t.get('egid')}
        ziel = os.environ.get('VARIANTE')                  # Vorschau: VARIANTE=A|B|C -> varianten/plaene/
        gef, b = zeichne(pid, egids, vol[pid], pid in extra, ziel and ziel[0], ziel and os.path.join(R, 'varianten/plaene', 'var-%s-%s.png' % (ziel[0], pid)))
        print('✓', pid, 'Breite %d m' % b, 'EGID gefunden:', sorted(gef), 'fehlt:', sorted(egids - gef))

if __name__ == '__main__':
    main(sys.argv[1:])
