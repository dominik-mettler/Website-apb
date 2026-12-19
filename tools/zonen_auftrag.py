"""Arbeitsblatt für eine Gemeinde: Wohnzonen mit Werten des kantonalen Datensatzes und die BZO-Dokumente.
Aufruf: python3 tools/zonen_auftrag.py <BFS-Nr|Name>
"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from zonen_bzo_bauen import werte, norm, WOHN, Z

wfs = json.load(open(os.path.join(Z, "wfs_zonen.json")))
doks = json.load(open(os.path.join(Z, "dokumente.json")))
a = sys.argv[1]
bfs = a if a in wfs else next(b for b, g in wfs.items() if norm(g["name"]) == norm(a))
g = wfs[bfs]
print("%s (BFS %s)\nWohnzonen laut kantonalem Datensatz (Code = Schlüssel, so wie im ÖREB):" % (g["name"], bfs))
for c, zw in sorted(g["zonen"].items()):
    if WOHN.match(zw.get("typ_zh") or ""):
        for v in sorted(zw["varianten"], key=lambda v: -v["n"]):
            print("  %-10s %-45s %s  (%d Flächen)" % (c, (zw["bezeichnung"] or "")[:45], werte(v, zw["typ_zh"]), v["n"]))
d = doks.get(bfs, {})
for k in ("bauordnung", "revisionen", "laufend"):
    print("%s:" % k)
    for x in d.get(k, []):
        print("  docid %s  %s  [%s %s]" % (x["docid"], x["titel"], x["status"], x["datum"]))
