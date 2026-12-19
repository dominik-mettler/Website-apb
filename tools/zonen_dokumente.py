"""BZO-Dokumente je Zürcher Gemeinde aus der ÖREB-Dokumentenablage (oerebdocs.zh.ch/api/v1/documents.json).
Pro BFS-Nr.: konsolidierte Bauordnung (in Kraft), jüngere Revisionen in Kraft, laufende Verfahren (Auflage, Festsetzung, Genehmigung).
Ausgabe: content/zonen/dokumente.json
"""
import json, os, re, urllib.request

API = "https://oerebdocs.zh.ch/api/v1/documents.json"
DOC = "https://oerebdocs.zh.ch/getDoc?docid="
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "zonen", "dokumente.json")


def eintrag(x):
    return {"docid": x["docid"], "titel": (x.get("titel") or "").strip(), "status": x.get("rechtsstatus"), "datum": (x.get("genehmigung_date") or "")[:10],
            "publiziert": (x.get("publication_date") or "")[:10], "url": DOC + str(x["docid"]), "datei": x.get("originaldocname")}


def main():
    with urllib.request.urlopen(urllib.request.Request(API, headers={"User-Agent": "zonen-dokumente"}), timeout=300) as r:
        alle = json.load(r)
    out = {}
    for x in alle:
        if x.get("thema") != "Nutzungsplanung - allgemein" or x.get("geloescht"):
            continue
        g = out.setdefault(str(x["bfs"]), {"bauordnung": [], "revisionen": [], "laufend": []})
        t = (x.get("titel") or "")
        if x.get("rechtsstatus") == "inKraft" and re.match(r"\s*(Bauordnung|Bau- und Zonenordnung|BZO)\b", t, re.I):
            g["bauordnung"].append(eintrag(x))
        elif x.get("rechtsstatus") == "inKraft" and re.search(r"BZO|Bau- und Zonenordnung|Bauordnung|Revision|IVHB|Nutzungsplanung", t, re.I):
            g["revisionen"].append(eintrag(x))
        elif x.get("rechtsstatus") in ("Festsetzung", "Genehmigung", "Vorpruefung / oeffentliche Auflage", "Rechtsmittelverfahren"):
            g["laufend"].append(eintrag(x))
    for g in out.values():
        for k in g:
            g[k].sort(key=lambda e: e["datum"] or e["publiziert"], reverse=True)
        g["bauordnung"].sort(key=lambda e: not re.match(r"\s*(Bauordnung|Bau- und Zonenordnung)", e["titel"], re.I))
        g["revisionen"] = g["revisionen"][:6]
    json.dump(out, open(OUT, "w"), ensure_ascii=False, indent=1)
    print(len(out), "Gemeinden ->", OUT)


if __name__ == "__main__":
    main()
