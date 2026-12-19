"""assets/data/bzo.json für alle Zürcher Gemeinden bauen.

Quellen (Vorrang von unten nach oben):
 1. Kantonaler Datensatz Nutzungsplanung ZH, Grundnutzung (OGD-WFS)  -> content/zonen/wfs_zonen.json (tools/zonen_wfs.py)
 2. Handerfasste Gemeinden aus content/potenzial/bzo_daten.py (BZO von Hand übertragen)
 3. Geprüfte Ergänzungen aus den BZO-Texten: content/zonen/bzo/<bfs>.json (Abstände, Längen, Artikel; "modus": "ersetzen" verwirft 2.)
Laufende Änderungen (festgesetzt / in Genehmigung): assets/data/bzo-laufend.json (aus wfs_zonen_proj.json, nur Information).
Abgleich Handerfassung <-> Kanton: content/zonen/ABGLEICH.md
Aufruf: python3 tools/zonen_bzo_bauen.py
"""
import collections, datetime, glob, importlib.util, json, os, re

HIER = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HIER, "..")
Z = os.path.join(ROOT, "content", "zonen")
WOHN = re.compile(r"^(W\d\+?|WG\d\+?|K|KW|Q|Z)$")
ABRUF = datetime.date.fromtimestamp(os.path.getmtime(os.path.join(Z, "wfs_zonen.json"))).strftime("%-d.%-m.%Y")


def norm(s):
    s = re.sub(r"\s*\(zh\)|\s+zh$", "", str(s or "").lower())
    return re.sub(r"[^a-z0-9]", "", s.replace("ä", "ae").replace("ö", "oe").replace("ü", "ue"))


def datum(s):
    return "%d.%d.%s" % (int(s[8:10]), int(s[5:7]), s[:4]) if s and len(s) >= 10 else ""


def pct(v):
    return round(v / 100, 4) if v is not None else None


def werte(v, typ):
    """Kantonale Attribute -> Format von bzo.json (siehe auswerten()/kennwerte() in potenzial.js)."""
    z = {}
    if v.get("ausnuetzungsziffer_max"): z["az"] = pct(v["ausnuetzungsziffer_max"])
    if v.get("baumassenziffer_max"): z["bmz"] = v["baumassenziffer_max"]
    if v.get("ueberbauungsziffer_max"): z["uez"] = pct(v["ueberbauungsziffer_max"])
    for a, b in (("vollgeschosse_max", "vg"), ("dachgeschosse_max", "dg"), ("untergeschosse_max", "ug"), ("attikageschosse", "attika")):
        if v.get(a) is not None: z[b] = v[a]
    tr, fh = v.get("fassadenhoehe_traufseitig"), v.get("fassadenhoehe")
    if tr:
        z["fh"] = tr
        if fh and fh != tr: z["fh_flach"] = fh
    elif fh:
        z["fh"] = fh
    if v.get("fassadenhoehe_giebelseitig"): z["fh_giebel"] = v["fassadenhoehe_giebelseitig"]
    if v.get("gebaeudehoehe_max"): z["gh"] = v["gebaeudehoehe_max"]
    if v.get("firsthoehe_max"): z["firsthoehe"] = v["firsthoehe_max"]
    if v.get("gesamthoehe"): z["gesamthoehe"] = v["gesamthoehe"]
    if v.get("gruenflaechenziffer_min"): z["gfz_gruen"] = pct(v["gruenflaechenziffer_min"])
    if v.get("freiflaechenziffer_min"): z["ffz"] = pct(v["freiflaechenziffer_min"])
    if v.get("wohnanteil_min"): z["wohnanteil_min"] = pct(v["wohnanteil_min"])
    if v.get("gewerbeanteil_min"): z["gewerbeanteil_min"] = pct(v["gewerbeanteil_min"])
    if (typ or "").startswith("WG"): z["gewerbe"] = True
    return z


KERN = ("az", "bmz", "uez", "vg", "dg", "fh", "gh")


def zone_aus_wfs(code, zw):
    typ = zw.get("typ_zh") or ""
    if not WOHN.match(typ):
        return {"wohnen": False, "q": "kt", "hinweis": "%s: keine Wohnzone." % (zw.get("bezeichnung") or code)}
    var = sorted(zw["varianten"], key=lambda v: -v["n"])
    z = werte(var[0], typ)
    z["q"] = "kt"
    m = var[0]["meta"][0] if var[0]["meta"] else {}
    if m.get("festsetzungsdatum"): z["stand"] = "festgesetzt " + datum(m["festsetzungsdatum"]) + (", genehmigt " + datum(m["genehmigungsdatum"]) if m.get("genehmigungsdatum") else "")
    andere = [v for v in var[1:] if any(werte(v, typ).get(k) != z.get(k) for k in KERN)]
    if andere:
        n_alle = sum(v["n"] for v in var)
        txt = "; ".join(", ".join("%s %s" % (k, werte(v, typ)[k]) for k in KERN if k in werte(v, typ)) or "ohne Werte" for v in andere[:3])
        z["hinweis"] = "Kantonaler Datensatz: an %d von %d Flächen abweichende Werte (%s) – Parzelle im ÖREB-Auszug prüfen." % (n_alle - var[0]["n"], n_alle, txt)
        z["unsicher"] = True
    return z


PBG270 = re.compile(r"§\s*270|kantonal\w* (Mindest|Grund|Grenz)abst|kantonalrechtliche Mindestabst|Grenzabstand nach PBG")


OHNE = ("bfs", "modus", "docid", "zonen", "abweichungen_kanton", "unsicher", "geprueft", "gemeindefelder_geprueft")


def recht(zonen):
    c = collections.Counter()
    for z in zonen.values():
        if z.get("wohnen") is False: continue
        if z.get("gh"): c["alt"] += 1
        elif z.get("fh") or z.get("fh_giebel") or z.get("gesamthoehe"): c["ivhb"] += 1
    if not c: return "unklar (keine Höhen im Datensatz)"
    if c["alt"] and c["ivhb"]: return "gemischt (IVHB und altes Recht)"
    return "IVHB (Fassadenhöhe)" if c["ivhb"] else "altes Recht (Gebäudehöhe)"


def laufend_text(bfs, proj, doks):
    teile = []
    for d in doks.get(bfs, {}).get("laufend", [])[:3]:
        teile.append("%s (%s%s)" % (d["titel"], d["status"], ", " + datum(d["datum"]) if d["datum"] else ""))
    if not teile and bfs in proj:
        st = collections.Counter()
        for zw in proj[bfs]["zonen"].values():
            for v in zw["varianten"]:
                st.update(v["status"])
        teile = ["%s (%d Flächen)" % (k.replace("laufendeAenderung.", ""), n) for k, n in st.most_common(2) if k != "inKraft"]
    return "; ".join(teile)


HAND_L = {}


def manuelle():
    spec = importlib.util.spec_from_file_location("bzo_daten", os.path.join(ROOT, "content", "potenzial", "bzo_daten.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    global HAND_L
    HAND_L = getattr(m, "L", {}) or {}
    return m.G


def main():
    wfs = json.load(open(os.path.join(Z, "wfs_zonen.json")))
    proj = json.load(open(os.path.join(Z, "wfs_zonen_proj.json")))
    doks = json.load(open(os.path.join(Z, "dokumente.json")))
    hand = manuelle()
    hand_nach_name = {norm(g["name"]): (k, g) for k, g in hand.items()}
    ergaenzt = {}
    ohne = os.environ.get("ZONEN_OHNE", "").split(",")
    for f in glob.glob(os.path.join(Z, "bzo", "*.json")):
        if os.path.basename(f)[:-5] in ohne: continue
        e = json.load(open(f))
        ergaenzt[str(e["bfs"])] = e
    out, laufend, abgleich, stand = {}, {}, [], []
    for bfs, g in sorted(wfs.items(), key=lambda x: x[1]["name"]):
        if bfs in ("None", "0"): continue
        name = g["name"]
        bo = (doks.get(bfs, {}).get("bauordnung") or [None])[0]
        zonen = {c: zone_aus_wfs(c, zw) for c, zw in g["zonen"].items() if c != "?"}
        lt = laufend_text(bfs, proj, doks)
        eintrag = {"name": name, "bfs": int(bfs),
                   "stand": "Kantonaler Datensatz Nutzungsplanung (OGD, Abruf %s)%s%s" % (ABRUF, "; " + bo["titel"] if bo else "", "; laufend: " + lt if lt else ""),
                   "quelle": bo["url"] if bo else "https://maps.zh.ch/oereb", "daten": "kt", "zonen": zonen}
        key, hg = hand_nach_name.get(norm(name), (None, None))
        e = ergaenzt.get(bfs)
        if hg and hg.get("zonen"):
            e = None
        if hg and not (e and e.get("modus") == "ersetzen"):
            # Handerfassung behalten, Abweichungen zum Kanton protokollieren, fehlende Zonen aus dem Kanton ergänzen
            neu = dict(hg, bfs=int(bfs), daten="hand+kt", zonen=dict(hg["zonen"]))
            vorhanden = {norm(k): k for k in hg["zonen"]}
            for c, z in zonen.items():
                hk = vorhanden.get(norm(c))
                if hk is None:
                    neu["zonen"][c] = z
                    continue
                h = hg["zonen"][hk]
                diff = ["%s: Hand %s / Kanton %s" % (k, h.get(k), z.get(k)) for k in KERN if z.get(k) is not None and h.get(k) is not None and abs(float(h[k]) - float(z[k])) > 1e-6]
                fehlt = [k for k in ("az", "bmz", "fh", "gh") if z.get(k) is not None and h.get(k) is None and not (k == "gh" and h.get("fh"))]
                if z.get("gh") and h.get("fh") and not h.get("gh"):
                    diff.append("Kanton altes Recht (gh %s), Hand IVHB (fh %s)" % (z["gh"], h["fh"]))
                if diff or fehlt:
                    abgleich.append((name, hk, "; ".join(diff + ["nur Kanton: %s=%s" % (k, z[k]) for k in fehlt])))
            if lt and "laufend" not in neu["stand"]:
                neu["laufend"] = lt
            eintrag, key = neu, key
        if e:
            if e.get("modus") == "ersetzen" or not hg:
                eintrag = dict(eintrag, daten="kt+bzo")
            for k, v in e.items():
                if k not in OHNE and v not in (None, "", []): eintrag[k] = v
            for c, zv in e.get("zonen", {}).items():
                ziel = next((k for k in eintrag["zonen"] if norm(k) == norm(c)), c)
                alt = eintrag["zonen"].get(ziel, {})
                zv = {k: v for k, v in zv.items() if k not in ("seite", "beleg", "docid", "beleg_bild")}
                if alt.get("q") == "kt" and ("fh" in zv or "gesamthoehe" in zv) and "gh" not in zv:
                    alt = {k: v for k, v in alt.items() if k not in ("gh", "firsthoehe")}
                eintrag["zonen"][ziel] = dict(alt, **zv, q="bzo" if not alt or alt.get("q") != "kt" else "kt+bzo")
                eintrag["zonen"][ziel] = {k: v for k, v in eintrag["zonen"][ziel].items() if v is not None}
                if eintrag["zonen"][ziel].pop("ziffer_offen", None): eintrag["zonen"][ziel]["q"] = "kt"
                nz = eintrag["zonen"][ziel]
                konflikt = [k for k in KERN if alt.get("q") == "kt" and k in alt and k in zv and alt[k] != zv[k]]
                if konflikt:
                    nz["unsicher"] = True
                    nz["hinweis"] = (nz.get("hinweis", "") + " Kantonaler Datensatz abweichend (%s) – BZO-Text massgebend, im ÖREB prüfen." % ", ".join("%s %s" % (k, alt[k]) for k in konflikt)).strip()
                elif any(k in zv for k in KERN) and not zv.get("unsicher"):
                    nz.pop("unsicher", None)
                for k in [k for k, v in nz.items() if v is None]:
                    del nz[k]
            eintrag["geprueft"] = e.get("geprueft", "")
        eintrag["recht"] = recht(eintrag["zonen"])
        if not (hg and hg.get("zonen")):
            for c, z in eintrag["zonen"].items():
                if z.get("wohnen") is not False and not c.upper().startswith("Q") and not z.get("ga_k") and not z.get("ga_g") and PBG270.search(z.get("hinweis", "")):
                    z["ga_k"] = 3.5
        if not (hg and hg.get("zonen")):
            if eintrag["recht"].startswith("IVHB"): eintrag["ivhb"] = True
            elif eintrag["recht"].startswith("altes"): eintrag["ivhb"] = False
            s = (e or {}).get("stand", "").lower()
            eintrag["rechtsstand"] = e["rechtsstand"] if e and e.get("rechtsstand") else ("teilweise" if "teilweise" in s else "in_kraft" if ("in kraft" in s or "genehmigt" in s) else "pruefen") if e else "in_kraft"
        out[key or norm(name)] = eintrag
        if bfs in proj:
            lz = {c: zone_aus_wfs(c, zw) for c, zw in proj[bfs]["zonen"].items()}
            lz = {c: z for c, z in lz.items() if z.get("wohnen") is not False}
            if lz:
                laufend[norm(name)] = {"name": name, "bfs": int(bfs), "verfahren": lt, "zonen": lz}
        wz = [z for z in eintrag["zonen"].values() if z.get("wohnen") is not False]
        stand.append({"bfs": int(bfs), "name": name, "daten": eintrag.get("daten"), "recht": eintrag["recht"], "wohnzonen": len(wz),
                      "mit_dichte": sum(1 for z in wz if z.get("az") or z.get("bmz") or z.get("uez")), "mit_abstand": sum(1 for z in wz if z.get("ga_k") or z.get("ga_g")),
                      "unsicher": sum(1 for z in wz if z.get("unsicher")), "bauordnung": bo["titel"] if bo else "", "quelle": eintrag["quelle"], "laufend": lt,
                      "geprueft": eintrag.get("geprueft", "")})
    for k, g in hand.items():
        if not any(norm(x["name"]) == norm(g["name"]) for x in out.values()):
            out[k] = g
    json.dump(out, open(os.path.join(ROOT, "assets", "data", "bzo.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    pl = os.path.join(ROOT, "content", "potenzial", "bzo-laufend.json")
    rev = HAND_L or (json.load(open(pl)) if os.path.exists(pl) else {})
    if rev:
        for k, g in rev.items():
            alt = laufend.get(k, {})
            laufend[k] = dict(g, bfs=out.get(k, {}).get("bfs", alt.get("bfs")), verfahren=g.get("verfahren") or g.get("stand", ""),
                              rechtsstand=g.get("rechtsstand", "festgesetzt"))
    json.dump(laufend, open(os.path.join(ROOT, "assets", "data", "bzo-laufend.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(stand, open(os.path.join(Z, "stand.json"), "w"), ensure_ascii=False, indent=1)
    with open(os.path.join(Z, "ABGLEICH.md"), "w") as f:
        f.write("# Abgleich Handerfassung (bzo_daten.py) ↔ kantonaler Datensatz\n\nAutomatisch erzeugt von `tools/zonen_bzo_bauen.py` (Abruf %s). "
                "Abweichung heisst: eine Quelle ist veraltet oder fehlerhaft – im BZO-Text klären.\n\n| Gemeinde | Zone | Abweichung |\n|---|---|---|\n" % ABRUF)
        for a in abgleich:
            f.write("| %s | %s | %s |\n" % a)
    print(len(out), "Gemeinden,", sum(len(g["zonen"]) for g in out.values()), "Zonen,", len(abgleich), "Abweichungen;",
          os.path.getsize(os.path.join(ROOT, "assets", "data", "bzo.json")) // 1024, "KB")


if __name__ == "__main__":
    main()
