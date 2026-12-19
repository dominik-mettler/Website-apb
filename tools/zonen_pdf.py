"""BZO-PDF holen und seitenweise als Text bereitstellen (Cache: $ZONEN_CACHE oder /tmp/zonen-pdf).
  python3 tools/zonen_pdf.py <docid> [suchwort ...]   -> lädt, zerlegt in Seiten, listet Seiten mit Treffern
  python3 tools/zonen_pdf.py <docid> --seite 12        -> gibt Seite 12 (Layout-Text) aus
"""
import os, re, subprocess, sys, urllib.request

CACHE = os.environ.get("ZONEN_CACHE", "/tmp/zonen-pdf")


def pdf(docid):
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, "%s.pdf" % docid)
    if not os.path.exists(p):
        req = urllib.request.Request("https://oerebdocs.zh.ch/getDoc?docid=%s" % docid, headers={"User-Agent": "zonen-pdf"})
        with urllib.request.urlopen(req, timeout=180) as r, open(p, "wb") as f:
            f.write(r.read())
    return p


def seiten(docid):
    t = os.path.join(CACHE, "%s.txt" % docid)
    if not os.path.exists(t):
        subprocess.run(["pdftotext", "-layout", pdf(docid), t], check=True)
    return open(t, encoding="utf-8", errors="replace").read().split("\f")


def main():
    docid = sys.argv[1]
    s = seiten(docid)
    if "--seite" in sys.argv:
        n = int(sys.argv[sys.argv.index("--seite") + 1])
        print(s[n - 1])
        return
    woerter = sys.argv[2:] or ["Grundabstand", "Gebäudelänge", "Ausnützungsziffer", "Baumassenziffer", "Mehrlängenzuschlag"]
    print("%d Seiten" % len(s))
    for i, txt in enumerate(s, 1):
        hits = [w for w in woerter if re.search(w, txt, re.I)]
        if hits:
            print("S. %d: %s" % (i, ", ".join(hits)))


if __name__ == "__main__":
    main()
