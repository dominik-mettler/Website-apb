"""Zonentypen Kanton Zürich aus dem OGD-WFS (harmonisierte Nutzungsplanung, Grundnutzung) holen.
Pro Gemeinde und Zonenabkürzung: Bezeichnung, kantonaler Typ, Kennwerte, Rechtsstatus, Daten, Dokument.
Ausgabe: content/zonen/wfs_zonen.json (in Kraft) und wfs_zonen_proj.json (laufende Änderungen), nur Sachdaten.
Aufruf: python3 tools/zonen_wfs.py
"""
import json, os, urllib.request, collections

URL = "https://maps.zh.ch/wfs/OGDZHWFS?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=ms:ogd-0156_arv_basis_np_gn_zonenflaeche{proj}_f&OUTPUTFORMAT=geojson&COUNT={n}&STARTINDEX={s}"
WERTE = ["ausnuetzungsziffer_min", "ausnuetzungsziffer_max", "baumassenziffer_max", "ueberbauungsziffer_max", "vollgeschosse_max", "dachgeschosse_max",
         "untergeschosse_max", "attikageschosse", "freiflaechenziffer_min", "gruenflaechenziffer_min", "gesamthoehe", "gebaeudehoehe_max", "firsthoehe_max",
         "fassadenhoehe", "fassadenhoehe_traufseitig", "fassadenhoehe_giebelseitig", "wohnanteil_min", "wohnanteil_max", "gewerbeanteil_min", "gewerbeanteil_max"]
META = ["rechtsstatus", "auflagedatum", "festsetzungsdatum", "genehmigung", "genehmigungsdatum", "inkraftsetzungsdatum", "publiziertab", "revisionsart_txt", "dokument"]
OUT = os.path.join(os.path.dirname(__file__), "..", "content", "zonen", "wfs_zonen{proj}.json")


def holen(proj):
    s, n, alle = 0, 2000, []
    while True:
        with urllib.request.urlopen(URL.format(n=n, s=s, proj=proj), timeout=300) as r:
            f = json.load(r)["features"]
        alle += [x["properties"] for x in f]
        print(s, len(f), flush=True)
        if len(f) < n:
            return alle
        s += n


def main(proj=""):
    gem = collections.defaultdict(lambda: {"name": "", "zonen": {}})
    for p in holen(proj):
        g = gem[p.get("typ_bfsnr")]
        g["name"] = p.get("typ_gemeindename") or g["name"]
        ab = (p.get("typ_gde_abkuerzung") or p.get("typ_gde_bezeichnung") or "?").strip()
        werte = {k: p[k] for k in WERTE if p.get(k) not in (None, "", 0)}
        key = json.dumps(werte, sort_keys=True)
        z = g["zonen"].setdefault(ab, {"bezeichnung": p.get("typ_gde_bezeichnung"), "typ_zh": p.get("typ_zh_abkuerzung"), "typ_zh_code": p.get("typ_zh_code"),
                                       "varianten": {}, "flaechen": 0})
        z["flaechen"] += 1
        v = z["varianten"].setdefault(key, dict(werte, n=0, status=collections.Counter(), meta=set()))
        v["n"] += 1
        v["status"][p.get("rechtsstatus")] += 1
        v["meta"].add(json.dumps({k: p.get(k) for k in META}, sort_keys=True))
    out = {}
    for bfs, g in sorted(gem.items(), key=lambda x: x[0] or 0):
        for z in g["zonen"].values():
            z["varianten"] = [dict({k: x for k, x in v.items() if k not in ("status", "meta")}, status=dict(v["status"]), meta=[json.loads(m) for m in sorted(v["meta"])])
                              for v in z["varianten"].values()]
        out[str(bfs)] = g
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(out, open(OUT.format(proj=proj), "w"), ensure_ascii=False, indent=1)
    print(len(out), "Gemeinden ->", OUT.format(proj=proj))


if __name__ == "__main__":
    main()
    main("_proj")
