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
NACHBAR, NACHBAR_L, PROJEKT, STRASSE_L, WASSER = (222, 222, 222), (110, 110, 110), (40, 40, 40), (150, 150, 150), (236, 236, 236)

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

def zeichne(pid, egids, vol, auswahl):
    if auswahl:
        pt = [gwr_punkt(e) for e in egids]; e0, n0 = sum(p[0] for p in pt) / len(pt), sum(p[1] for p in pt) / len(pt)
        cs = [p for f in lcsf(e0 - 200, n0 - 200, e0 + 200, n0 + 200) if str(f['properties'].get('GWR_EGID') or '') in egids
              for rg in ringe(f['geometry']) for p in rg[0]]
    else: cs = [wgs_lv95(x, y) for t in vol for x, y in t['ring']]
    ce, cn = (min(c[0] for c in cs) + max(c[0] for c in cs)) / 2, (min(c[1] for c in cs) + max(c[1] for c in cs)) / 2
    ausd = max(max(c[0] for c in cs) - min(c[0] for c in cs), (max(c[1] for c in cs) - min(c[1] for c in cs)) * 1.5)
    breite = max(260, min(700, ausd * 4.5))          # Meter über die Bildbreite
    hoehe = breite * H / W
    feats = lcsf(ce - breite * .6, cn - hoehe * .6, ce + breite * .6, cn + hoehe * .6)
    k = W * SS / breite
    def px(pt): return ((pt[0] - ce) * k + W * SS / 2, (cn - pt[1]) * k + H * SS / 2)
    im = Image.new('RGB', (W * SS, H * SS), 'white'); d = ImageDraw.Draw(im)
    lw = lambda m: max(1, round(m * SS))
    gef = set()
    for f in feats:                                   # Gewässer und Strassen zuerst
        art = f['properties'].get('Art') or ''
        for rg in ringe(f['geometry']):
            if art.startswith('Gewaesser'): d.polygon([px(p) for p in rg[0]], fill=WASSER)
            elif art in ('Strasse_Weg', 'Trottoir', 'Verkehrsinsel', 'Bahn'): d.polygon([px(p) for p in rg[0]], outline=STRASSE_L, width=lw(1.6))
    for f in feats:
        if f['properties'].get('Art') != 'Gebaeude': continue
        eg = str(f['properties'].get('GWR_EGID') or ''); proj = eg in egids
        if proj: gef.add(eg)
        for rg in ringe(f['geometry']):
            d.polygon([px(p) for p in rg[0]], fill=PROJEKT if proj else NACHBAR, outline=PROJEKT if proj else NACHBAR_L, width=lw(1.4))
            for loch in rg[1:]: d.polygon([px(p) for p in loch], fill='white', outline=NACHBAR_L, width=lw(1.4))
    if not gef:                                        # ohne EGID-Treffer: Umriss aus volumen.json
        for t in vol: d.polygon([px(wgs_lv95(*p)) for p in t['ring']], fill=PROJEKT, outline=PROJEKT, width=lw(1.4))
    im = im.resize((W, H), Image.LANCZOS); d = ImageDraw.Draw(im)
    fnt = ImageFont.truetype(FONT, 30)
    # Nordpfeil (Raster ist nordorientiert, LV95)
    x0, y0, L = W - 150, H - 330, 120
    d.line([(x0, y0 + L), (x0, y0)], fill=(30, 30, 30), width=3)
    d.polygon([(x0, y0 - 8), (x0 - 22, y0 + 46), (x0, y0 + 34)], fill=(30, 30, 30))
    d.polygon([(x0, y0 - 8), (x0 + 22, y0 + 46), (x0, y0 + 34)], outline=(30, 30, 30), fill='white', width=3)
    tw = d.textlength('N', font=fnt); d.text((x0 - tw / 2, y0 - 56), 'N', font=fnt, fill=(30, 30, 30))
    # Massstabsbalken: 4 Felder à 10/20/25/50 m, je nach Ausschnitt
    feld = next(s for s in (10, 20, 25, 50) if s * W / breite >= 70)
    fw = feld * W / breite; bx, by, bh = W - 210 - 4 * fw, H - 120, 16
    for i in range(4):
        d.rectangle([bx + i * fw, by, bx + (i + 1) * fw, by + bh], fill=(30, 30, 30) if i % 2 == 0 else 'white', outline=(30, 30, 30), width=2)
    for i in (0, 2, 4):
        z = str(i * feld); d.text((bx + i * fw - d.textlength(z, font=fnt) / 2, by - 46), z, font=fnt, fill=(30, 30, 30))
    d.text((bx + 4 * fw + d.textlength(str(4 * feld), font=fnt) / 2 + 10, by - 46), 'm', font=fnt, fill=(30, 30, 30))
    out = os.path.join(R, 'assets/img/projects', pid)
    im.save(os.path.join(out, 'situation.webp'), 'WEBP', quality=90, method=6)
    s = im.copy(); s.thumbnail((1200, 800), Image.LANCZOS); s.save(os.path.join(out, 'situation-s.webp'), 'WEBP', quality=88, method=6)
    return gef, round(breite)

def main(ids):
    vol = json.load(open(os.path.join(R, 'content/volumen.json')))
    pf = os.path.join(R, 'content/situation-auswahl.json')
    extra = {k: v for k, v in (json.load(open(pf)).items() if os.path.exists(pf) else []) if not k.startswith('_')}
    for pid in ids or sorted(ALT):
        if pid not in vol: print('–', pid, 'kein Volumen'); continue
        egids = {str(e) for e in extra[pid]} if pid in extra else {str(t['egid']) for t in vol[pid] if t.get('egid')}
        gef, b = zeichne(pid, egids, vol[pid], pid in extra)
        print('✓', pid, 'Breite %d m' % b, 'EGID gefunden:', sorted(gef), 'fehlt:', sorted(egids - gef))

if __name__ == '__main__':
    main(sys.argv[1:])
