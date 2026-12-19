"""content/zonen/STAND.md aus stand.json (zonen_bzo_bauen.py), stichproben.json (zonen_stichprobe.py) und den Bezirken (OGD-WFS, Cache bezirke.json).
Status: geprüft = BZO-Ergänzung mit Belegen + Stichprobe ok; erfasst = kantonale Kennwerte (ohne Abstände/Längen); unsicher = Widersprüche/abweichende
Werte oder Stichprobe ohne Treffer; fehlt = keine Dichte in den Wohnzonen.
"""
import json, os, re, urllib.request

Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "zonen")
PRIO = ["Uster", "Wald (ZH)", "Volketswil", "Schwerzenbach", "Maur", "Hombrechtikon", "Fällanden", "Zürich", "Wädenswil", "Wallisellen", "Schlieren",
        "Pfäffikon", "Niederweningen", "Küsnacht (ZH)", "Herrliberg", "Grüningen", "Greifensee", "Gossau (ZH)", "Meilen", "Dübendorf", "Dietikon", "Bonstetten",
        "Wetzikon (ZH)", "Egg", "Mönchaltorf"]
BEZ_PRIO = ["Uster", "Hinwil", "Pfäffikon", "Meilen"]


def bezirke():
    p = os.path.join(Z, "bezirke.json")
    if not os.path.exists(p):
        u = "https://maps.zh.ch/wfs/OGDZHWFS?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=ms:ogd-0095_arv_basis_up_gemeinden_f&OUTPUTFORMAT=geojson"
        with urllib.request.urlopen(u, timeout=300) as r:
            f = json.load(r)["features"]
        json.dump({str(x["properties"]["bfs"]): x["properties"]["bezirksname"] for x in f if x["properties"]["bfs"]}, open(p, "w"), ensure_ascii=False, indent=0)
    return json.load(open(p))


def main():
    st = json.load(open(os.path.join(Z, "stand.json")))
    sp = json.load(open(os.path.join(Z, "stichproben.json"))) if os.path.exists(os.path.join(Z, "stichproben.json")) else {}
    bz = bezirke()
    zeilen, zaehl = [], {}
    def rang(x):
        b = bz.get(str(x["bfs"]), "")
        return (0 if x["name"] in PRIO else 1 if b in BEZ_PRIO else 2, b, x["name"])
    for x in sorted(st, key=rang):
        s = sp.get(str(x["bfs"]), {})
        probe = "%s/%s" % (s.get("ok", "–"), s.get("von", "–")) if s else "–"
        if not x["wohnzonen"] or not x["mit_dichte"]:
            status = "fehlt"
        elif "bzo" in (x["daten"] or "") and s and s.get("ok") == s.get("von"):
            status = "geprüft"
        elif x["unsicher"] or (s and s.get("ok", 0) < s.get("von", 0)):
            status = "unsicher"
        else:
            status = "erfasst"
        zaehl[status] = zaehl.get(status, 0) + 1
        q = x["quelle"]
        zeilen.append("| %s | %s | **%s** | %s | %d/%d | %d | %d | %s | [%s](%s) | %s |" % (
            x["name"], bz.get(str(x["bfs"]), ""), status, x["daten"], x["mit_dichte"], x["wohnzonen"], x["mit_abstand"], x["unsicher"], probe,
            re.sub(r"\|", "/", x["bauordnung"] or "–"), q, re.sub(r"\|", "/", (x["laufend"] or "")[:90])))
    kopf = ("# Stand Zonenwerte Kanton Zürich\n\nErzeugt von `tools/zonen_stand.py`. Reihenfolge: apb-Orte und Nachbarn, Bezirke Uster/Hinwil/Pfäffikon/Meilen, Rest.\n\n"
            "Status: **geprüft** = Abstände/Längen aus BZO-Text mit Seitenbeleg (`tools/zonen_belege_pruefen.py`) und Stichprobe ok · **erfasst** = Kennwerte aus dem "
            "kantonalen Datensatz (Dichte, Geschosse, Höhen; keine Abstände/Längen) · **unsicher** = abweichende Werte im Datensatz oder Stichprobe ohne Treffer · **fehlt** = keine Dichte.\n\n"
            "Zählung: %s\n\n| Gemeinde | Bezirk | Status | Daten | Wohnzonen mit Dichte | mit Abstand | unsicher | Stichprobe | Quelle | Laufend |\n|---|---|---|---|---|---|---|---|---|---|\n"
            % ", ".join("%s %d" % kv for kv in sorted(zaehl.items())))
    open(os.path.join(Z, "STAND.md"), "w").write(kopf + "\n".join(zeilen) + "\n")
    print(zaehl)


if __name__ == "__main__":
    main()
