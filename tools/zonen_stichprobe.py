"""Stichprobe: echte Parzellen je Zone holen und prüfen, ob der Zonencode aus dem ÖREB-Auszug in assets/data/bzo.json gefunden wird
(gleiche Logik wie auswerten() in assets/js/potenzial.js).
Aufruf: python3 tools/zonen_stichprobe.py [BFS-Nr ...] [--n 3]   -> content/zonen/stichproben.json (wird ergänzt)
"""
import json, os, re, sys, urllib.parse, urllib.request

HIER = os.path.dirname(os.path.abspath(__file__))
WFS = "https://maps.zh.ch/wfs/OGDZHWFS"
LAYER = "ms:ogd-0156_arv_basis_np_gn_zonenflaeche_f"
OUT = os.path.join(HIER, "..", "content", "zonen", "stichproben.json")
WOHN = re.compile(r"^(W\d\+?|WG\d\+?|K|KW|Q|Z)$")


def get(url, timeout=60):
    req = urllib.request.Request(url, headers={"User-Agent": "zonen-stichprobe"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r)


def norm(s):
    s = str(s or "").lower()
    s = re.sub(r"\s*\(zh\)|\s+zh$", "", s)
    s = s.replace("ä", "ae").replace("ö", "oe").replace("ü", "ue")
    return re.sub(r"[^a-z0-9]", "", s)


def txt(x):
    if isinstance(x, list):
        return (x[0] or {}).get("Text", "") if x else ""
    return x.get("Text", "") if isinstance(x, dict) else (x or "")


def innen(ring, x, y):
    c = False
    for i in range(len(ring)):
        x1, y1 = ring[i - 1][:2]
        x2, y2 = ring[i][:2]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c


def punkt(geom):
    polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
    poly = max(polys, key=lambda p: len(p[0]))
    ring = poly[0]
    xs, ys = [p[0] for p in ring], [p[1] for p in ring]
    best = None
    for i in range(1, 12):
        for j in range(1, 12):
            x = min(xs) + (max(xs) - min(xs)) * i / 12
            y = min(ys) + (max(ys) - min(ys)) * j / 12
            if innen(ring, x, y) and not any(innen(h, x, y) for h in poly[1:]):
                d = min((x - a) ** 2 + (y - b) ** 2 for a, b in zip(xs, ys))
                if not best or d > best[0]:
                    best = (d, x, y)
    return best[1:] if best else None


def flaechen(bfs, code, n):
    f = ("<Filter><And><PropertyIsEqualTo><ValueReference>typ_bfsnr</ValueReference><Literal>%s</Literal></PropertyIsEqualTo>"
         "<PropertyIsEqualTo><ValueReference>typ_gde_abkuerzung</ValueReference><Literal>%s</Literal></PropertyIsEqualTo></And></Filter>") % (bfs, code.replace("&", "&amp;").replace("<", "&lt;"))
    q = urllib.parse.urlencode({"SERVICE": "WFS", "VERSION": "2.0.0", "REQUEST": "GetFeature", "TYPENAMES": LAYER, "OUTPUTFORMAT": "geojson", "COUNT": n, "FILTER": f})
    return get(WFS + "?" + q)["features"]


def parzelle(x, y):
    u = ("https://api3.geo.admin.ch/rest/services/api/MapServer/identify?geometryType=esriGeometryPoint&layers=all:ch.swisstopo-vd.amtliche-vermessung"
         "&tolerance=0&sr=2056&returnGeometry=false&imageDisplay=100,100,96&geometry=%f,%f&mapExtent=%f,%f,%f,%f") % (x, y, x - 50, y - 50, x + 50, y + 50)
    r = get(u).get("results") or []
    return (r[0].get("attributes") or r[0].get("properties") or {}).get("egris_egrid") if r else None


def oereb_zone(egrid, bzo):
    ex = get("https://maps.zh.ch/oereb/v2/extract/json?EGRID=" + egrid, 120)["GetExtractByIdResponse"]["Extract"]
    re_ = ex["RealEstate"]
    gem = next((g for g in bzo.values() if norm(g["name"]) == norm(re_["MunicipalityName"])), None)
    gn = [r for r in re_.get("RestrictionOnLandownership", []) if "Grundnutzung" in (r["Theme"].get("SubCode") or "") and r["Theme"].get("code") == "ch.Nutzungsplanung"]
    out = []
    for r in gn:
        lt = txt(r["LegendText"])
        m = re.search(r"\(([^)]{1,14})\)\s*$", lt)
        code = m.group(1) if m else ""
        key = None
        if gem and code:
            for k in gem["zonen"]:
                if norm(k) == norm(code) or norm(k) == re.sub("g$", "", norm(code)):
                    key = k
                    break
        out.append({"legende": lt, "code": code, "treffer": key, "anteil": r.get("AreaShare"), "status": (r.get("Lawstatus") or {}).get("Code")})
    return re_["MunicipalityName"], bool(gem), out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 2
    args = [a for a in args if a != str(n)] if "--n" in sys.argv else args
    wfs = json.load(open(os.path.join(HIER, "..", "content", "zonen", "wfs_zonen.json")))
    bzo = json.load(open(os.path.join(HIER, "..", "assets", "data", "bzo.json")))
    res = json.load(open(OUT)) if os.path.exists(OUT) else {}
    for bfs in args or list(wfs):
        g = wfs[bfs]
        codes = sorted([c for c, z in g["zonen"].items() if WOHN.match(z.get("typ_zh") or "")], key=lambda c: -g["zonen"][c]["flaechen"])[:n]
        proben = []
        for c in codes:
            try:
                fs = flaechen(bfs, c, 3)
                p = next((punkt(f["geometry"]) for f in fs if f.get("geometry") and punkt(f["geometry"])), None)
                eg = parzelle(*p) if p else None
                if not eg:
                    proben.append({"zone_wfs": c, "fehler": "keine Parzelle"})
                    continue
                name, gem_ok, zonen = oereb_zone(eg, bzo)
                proben.append({"zone_wfs": c, "egrid": eg, "punkt": [round(p[0]), round(p[1])], "gemeinde_oereb": name, "gemeinde_gefunden": gem_ok, "oereb": zonen})
            except Exception as e:
                proben.append({"zone_wfs": c, "fehler": str(e)[:200]})
        ok = sum(1 for p in proben if any(z.get("treffer") for z in p.get("oereb", [])))
        res[bfs] = {"name": g["name"], "ok": ok, "von": len(proben), "proben": proben}
        print(bfs, g["name"], "%d/%d" % (ok, len(proben)), flush=True)
        json.dump(res, open(OUT, "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
