"""Prüft die Ergänzungen content/zonen/bzo/<bfs>.json gegen ihre Quellen:
 1. Jede Zahl (Länge, Abstände, Ziffern, Geschosse, Höhen) muss auf der angegebenen PDF-Seite vorkommen (Schutz gegen Abschreib-/Lesefehler).
 2. Werte, die auch der kantonale Datensatz hat (AZ, BMZ, VG, DG, FH, GH), werden mit ihm verglichen.
Ausgabe: content/zonen/PRUEFUNG.md; Rückgabe 1, wenn Belege fehlen.
"""
import glob, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from zonen_pdf import seiten
from zonen_bzo_bauen import werte, norm, WOHN

Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "zonen")
ZAHLEN = ("laenge", "ga_k", "ga_g", "ga_max", "mlz_max", "az", "bmz", "uez", "vg", "dg", "fh", "fh_giebel", "fh_flach", "gh", "gesamthoehe")


def formen(k, v):
    f = {v} if isinstance(v, (int, float)) else set()
    out = set()
    for x in list(f) + ([round(v * 100, 2)] if k in ("az", "uez") and v < 5 else []):
        for s in ("%g" % x, "%.1f" % x, "%.2f" % x):
            out |= {s, s.replace(".", ",")}
        if float(x).is_integer():
            out.add(str(int(x)))
    return out


def vorhanden(k, v, text):
    toks = set(re.findall(r"\d+(?:[.,]\d+)?", text))
    return bool(formen(k, v) & toks) or (isinstance(v, float) and any(abs(float(t.replace(",", ".")) - v) < 1e-6 for t in toks))


def main():
    wfs = json.load(open(os.path.join(Z, "wfs_zonen.json")))
    zeilen, fehler = [], 0
    for f in sorted(glob.glob(os.path.join(Z, "bzo", "*.json"))):
        e = json.load(open(f))
        bfs = str(e["bfs"])
        zeilen.append("\n## %s (BFS %s)\n" % (e.get("name"), bfs))
        kz = {norm(c): zw for c, zw in wfs.get(bfs, {}).get("zonen", {}).items()}
        for c, z in e.get("zonen", {}).items():
            doc, s = z.get("docid", e.get("docid")), z.get("seite", e.get("seite"))
            s = s if isinstance(s, list) else [s] if s else []
            text = "\n".join(seiten(doc)[i - 1] for i in s) if doc and s else ""
            fehlt = [k for k in ZAHLEN if k in z and isinstance(z[k], (int, float)) and not vorhanden(k, z[k], text)]
            for k in ("mlz", "mlz_g"):
                if isinstance(z.get(k), list) and z[k][1] and not vorhanden("laenge", z[k][1], text):
                    fehlt.append(k)
            kt = kz.get(norm(c))
            diff = []
            if kt and WOHN.match(kt.get("typ_zh") or ""):
                kw = werte(sorted(kt["varianten"], key=lambda v: -v["n"])[0], kt["typ_zh"])
                diff = ["%s BZO %s / Kanton %s" % (k, z[k], kw[k]) for k in ("az", "bmz", "vg", "dg", "fh", "gh") if z.get(k) is not None and k in kw and abs(float(z[k]) - float(kw[k])) > 1e-6]
            elif not kt:
                diff = ["Zonencode nicht im kantonalen Datensatz"]
            if not text:
                fehlt = ["keine Seite/docid angegeben"]
            if fehlt and z.get("beleg_bild"):
                fehlt, diff = [], diff + ["Beleg von Hand am Seitenbild: " + (z["beleg_bild"] if isinstance(z["beleg_bild"], str) else "ja")]
            fehler += bool(fehlt)
            zeilen.append("- %s: %s%s" % (c, "Belege ok" if not fehlt else "**nicht auf Seite %s gefunden: %s**" % (s, ", ".join(fehlt)),
                                          (" · Abweichung zum Kanton: " + "; ".join(diff)) if diff else ""))
    open(os.path.join(Z, "PRUEFUNG.md"), "w").write("# Prüfung der BZO-Ergänzungen\n\nErzeugt von `tools/zonen_belege_pruefen.py`.\n" + "\n".join(zeilen) + "\n")
    print("\n".join(zeilen))
    print("\nZonen ohne Beleg:", fehler)
    return 1 if fehler else 0


if __name__ == "__main__":
    sys.exit(main())
