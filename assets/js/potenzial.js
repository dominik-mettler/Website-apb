/* ==========================================================================
   apb architekten ag – Potenzial (Etappe 1)
   Parzelle suchen -> amtliche Vermessung (geo.admin) -> ÖREB-Auszug Kanton Zürich (maps.zh.ch)
   -> Zonenwerte aus assets/data/bzo.json -> Kennwerte, Ampel, Baufeld (in 3D)
   Ersteinschätzung, ersetzt keine Vorabklärung beim Bauamt.
   ========================================================================== */
(function () {
  "use strict";
  var ROOT = window.APB_ROOT || "";
  var EN = (document.documentElement.lang || "").indexOf("en") === 0;
  var root = document.querySelector("[data-pz-tool]");
  if (!root) return;
  var BZO = null, LAUF = {}, aktuell = null, standard = "mittel";
  var NWF = { einfach: { "2.5": 50, "3.5": 70, "4.5": 90, "5.5": 110 }, mittel: { "2.5": 60, "3.5": 82, "4.5": 105, "5.5": 125 }, gehoben: { "2.5": 75, "3.5": 100, "4.5": 130, "5.5": 155 } };
  var MIX = { "2.5": 0.30, "3.5": 0.40, "4.5": 0.25, "5.5": 0.05 };
  var GH = 3.0;                       // Geschosshöhe [m] (Annahme)
  var SOCKEL = 0.6;                   // Reserve Sockel + Dachrand [m], wo die BZO keine Vollgeschosszahl nennt (Annahme)
  function nHoehe(z, h) { return h ? Math.max(1, Math.floor((z.vg ? h : h - SOCKEL) / GH + 1e-6)) : 99; }
  var EFF = 0.78;                     // Hauptnutzfläche / Geschossfläche (Annahme, Spänner)
  function feld(a, n) { var z = a.zone || {}, g = a.gem || {}; return z[n] != null ? z[n] : g[n]; }   // Zonenwert vor Gemeindewert
  function seiteName(d) { return d[1] < -0.5 ? t("Süd", "south") : d[1] > 0.5 ? t("Nord", "north") : d[0] < 0 ? t("West", "west") : t("Ost", "east"); }
  function rsText(g, rev) {
    g = g || {}; var r = g.rechtsstand, x = "";
    if (r === "festgesetzt") x = t("Rechtsstand: Die BZO ist festgesetzt, aber noch nicht genehmigt. Bis zur Inkraftsetzung gilt die bisherige BZO; die neue wirkt nur einschränkend (§§ 234 f. PBG, negative Vorwirkung). Gerechnet ist nach der neuen BZO. Auslegung – mit dem Bauamt klären.", "Legal status: code adopted but not yet approved; the previous code applies, the new one restricts (§§ 234 f. PBG).");
    else if (r === "teilweise") x = t("Rechtsstand: Teile der BZO sind nicht genehmigt. Werte der betroffenen Artikel mit dem Bauamt prüfen.", "Legal status: parts of the code are not approved – check with the building authority.");
    else if (r === "pruefen") x = t("Rechtsstand der erfassten BZO nicht belegt (Inkraftsetzung prüfen).", "Legal status of the recorded code not verified.");
    if (g.laufend && !rev) x += (x ? " " : "") + t("Laufende Planung: ", "Pending revision: ") + g.laufend + t(". Gerechnet ist nach der geltenden BZO. Eine beantragte oder festgesetzte Revision kann einem Vorhaben entgegengehalten werden, wenn sie es nachteilig beeinflusst, längstens drei Jahre (§§ 234 f. PBG) – strengere Werte der Revision mit dem Bauamt prüfen.", ". Computed with the code in force; a pending revision may restrict a project (§§ 234 f. PBG).");
    return x;
  }
  function ivhb(g, z) { g = g || {}; z = z || {}; if (z.ivhb != null) return !!z.ivhb; if (g.ivhb != null) return !!g.ivhb; if (z.fh) return true; if (z.gh) return false; return /IVHB/.test(g.stand || "") && !/vor IVHB/.test(g.stand); }   // Zone vor Gemeinde (gemischte Gemeinden), sonst aus Höhenbegriff
  // Strengerer Wert je Regel (§§ 234 f. PBG, negative Vorwirkung): Grundlage geltende BZO; eine festgesetzte Revision wirkt nur einschränkend.
  var R_MIN = ["az", "bmz", "uez", "vg", "dg", "laenge", "tiefe_max"], R_MAX = ["ga_k", "ga_g", "vorzone", "laenge_min", "tiefe_min", "wohnanteil_min", "gfz_gruen", "areal_min"],
    R_BONUS = ["attika", "az_bonus", "gewerbe_bonus_rel", "eg_bonus_bmz", "areal_vg_plus", "areal_fh_plus", "kleinbauten_bmz", "dachaufbauten"],
    R_HOEHE = ["fh", "fh_flach", "fh_giebel", "fh_attika", "gh", "gesamthoehe"];
  var REVFN = { az: "AZ", bmz: "BMZ", uez: "ÜZ", vg: "VG", dg: "DG", attika: "Attika", laenge: t("Gebäudelänge", "length"), ga_k: t("Grenzabstand klein", "small distance"), ga_g: t("Grenzabstand gross", "large distance"), ga_max: t("Grenzabstand max.", "max. distance"), mlz: t("Mehrlängenzuschlag", "length surcharge"), fh: "FH", fh_flach: t("FH Flachdach", "FH flat roof"), fh_giebel: t("FH giebelseitig", "FH gable"), gh: t("Gebäudehöhe", "building height"), gesamthoehe: t("Gesamthöhe", "total height"), az_bonus: t("AZ-Bonus", "FAR bonus"), gewerbe_bonus_rel: t("Gewerbebonus", "commercial bonus"), eg_bonus_bmz: t("BMZ-Bonus hohes EG", "volume bonus high ground floor"), areal_fh_plus: t("Areal: Mehrhöhe", "estate: extra height"), areal_vg_plus: t("Areal: Mehrgeschosse", "estate: extra storeys"), areal_min: t("Arealfläche min.", "min. estate area"), kleinbauten_bmz: t("BMZ Kleinbauten", "volume small buildings"), dachaufbauten: t("Dachaufbauten", "dormers"), gfz_gruen: t("Grünflächenziffer", "green space ratio"), vorzone: t("Strassenabstand", "street setback"), wohnanteil_min: t("Wohnanteil min.", "min. housing share") };
  function ohneZiffer(z) { return z.gf_modus === "baufeld" || !z.az && !z.bmz && !z.uez && /bzo/.test(z.q || "") && !!(z.vg || z.fh || z.gh); }   // BZO-Text geprüft (q kt+bzo) und ohne Ziffer: Dichte nur über Grundmasse
  function strenger(gem, z, key) {
    if (!gem || !z || z.wohnen === false && !z.az && !z.bmz) return z;
    var gk = Object.keys(BZO || {}).filter(function (k) { return BZO[k] === gem; })[0], L = gk && LAUF[gk];
    if (!L || !L.zonen) return z;
    var n = function (c) { return norm(c); }, zr = null;
    Object.keys(L.zonen).forEach(function (c) { if (n(c) === n(key)) zr = L.zonen[c]; });
    var e = Object.assign({}, z), tab = [], nv = [], gl = function (x, y) { return Math.abs(x - y) < 0.005; }, b = function (f) { return z[f] != null ? z[f] : gem[f]; };
    var vers = L.verfahren || L.stand || t("Revision", "revision");
    var voll = L.rechtsstand === "festgesetzt";   // vollständige Erfassung (bzo_daten.L); sonst nur geänderte Zonen aus dem kantonalen Layer
    if (!zr && !voll || zr && !voll && !/^festgesetzt/.test(zr.stand || "")) return z;
    if (!zr) { e.rev = { name: vers, tab: [], nv: [t("Zone in der Revision nicht erfasst – Revision mit dem Bauamt prüfen", "Zone not found in the revision – check with the authority")] }; return e; }
    function nimm(f, wert) { var g0 = b(f), m = g0 != null && (wert === g0 || gl(wert, g0)) ? (zr[f] === g0 || gl(zr[f], g0) ? "beide" : "geltend") : "revision"; e[f] = m === "revision" ? wert : g0; tab.push([f, g0, zr[f], m]); }
    R_MIN.concat(R_BONUS).forEach(function (f) { if (zr[f] == null) return; if (b(f) != null) nimm(f, Math.min(b(f), zr[f])); else if (R_MIN.indexOf(f) >= 0) nimm(f, zr[f]); else tab.push([f, null, zr[f], "kein"]); });
    R_MAX.forEach(function (f) { if (zr[f] == null || b(f) == null && (f === "vorzone" || !(zr[f] > 0))) return; nimm(f, b(f) != null ? Math.max(b(f), zr[f]) : zr[f]); });
    if (zr.ga_max != null && b("ga_max") != null) nimm("ga_max", Math.max(b("ga_max"), zr.ga_max));
    if (zr.mlz) { var m0 = b("mlz"), m1 = zr.mlz, sf = m0 && gl(m0[0], m1[0]), mm = m0 ? [sf ? m0[0] : Math.max(m0[0], m1[0]), Math.min(m0[1], m1[1])] : m1; e.mlz = mm; tab.push(["mlz", m0, m1, !m0 || !gl(mm[0], m0[0]) || mm[1] !== m0[1] ? "revision" : (sf && m1[1] === m0[1] ? "beide" : "geltend")]); }
    var sysG = ivhb(gem, z), sysR = zr.ivhb != null ? !!zr.ivhb : L.ivhb != null ? !!L.ivhb : !!(zr.fh || zr.fh_giebel);
    var hR = R_HOEHE.filter(function (f) { return zr[f] != null; });
    if (hR.length && sysG === sysR) hR.forEach(function (f) { nimm(f, b(f) != null ? Math.min(b(f), zr[f]) : zr[f]); });
    else if (hR.length) nv.push(t("Höhen nicht vergleichbar (geltend ", "Heights not comparable (in force ") + (sysG ? "IVHB" : t("altes Recht, Gebäudehöhe", "old law, building height")) + t(", Revision ", ", revision ") + (sysR ? "IVHB" : t("altes Recht", "old law")) + "): " + hR.map(function (f) { return f + " " + zr[f] + " m"; }).join(", ") + t(" – gerechnet nach geltender BZO; beide prüfen", " – computed with the code in force; check both"));
    if (zr.wohnen === false && z.wohnen !== false) { e.wohnen = false; tab.push(["wohnen", t("ja", "yes"), t("nein", "no"), "revision"]); }
    if (zr.dachform && !z.dachform) nimm("dachform", zr.dachform);
    ["hinweis", "ug_wohnen"].forEach(function (f) { if (zr[f] && zr[f] !== z[f]) nv.push(t("Revision: ", "Revision: ") + zr[f]); });
    e.rev = { name: vers, tab: tab, nv: nv };
    return e;
  }
  // Fläche eines Dach-/Attikageschosses als Anteil der Grundfläche. Harmonisiert: Attika nur an den Traufseiten um ½ Höhe zurück (§ 275 Abs. 4 PBG), Kniestock bis 1.5 m (Abs. 2)
  function dachAnteil(z, dach, g) {
    if (dach === "attika" && (z.attika || z.dg)) return ivhb(g, z) ? Math.round((TIEFE - GH) / TIEFE * 100) / 100 : 0.6;
    if (dach === "sattel" && z.dg) return ivhb(g, z) ? 0.65 : 0.55;
    return 0;
  }
  // § 255 Abs. 3 PBG (alt Abs. 2): Dach-, Attika- und Untergeschosse zählen nur, soweit sie je Geschoss GF max ÷ zulässige Vollgeschosse übersteigen. Baumassenziffer: alles Oberirdische zählt.
  function dgFrei(z, k) { if (z.bmz) return 0; if (k.baufeldModus || z.uez) return Infinity; var vg = z.vg_bzo || z.vg || k.geschosse; return vg && k.gf ? k.gf / vg : 0; }

  function t(de, en) { return EN && en ? en : de; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function txt(x) { return Array.isArray(x) ? (x[0] && x[0].Text) || "" : (x && x.Text) || x || ""; }
  function zahl(n, d) { return Number(n).toLocaleString("de-CH", { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }).replace(/,/g, "’"); }
  function norm(s) { return String(s || "").toLowerCase().replace(/\s*\(zh\)|\s+zh$/g, "").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/[^a-z0-9]/g, ""); }
  function el(h) { var d = document.createElement("div"); d.innerHTML = h; return d.firstElementChild; }
  function json(u, ms) {   // mit Zeitlimit: hängende Dienste sollen nicht endlos «werden geladen» zeigen
    var ac = window.AbortController ? new AbortController() : null, to = ac ? setTimeout(function () { ac.abort(); }, ms || 20000) : 0;
    return fetch(u, ac ? { signal: ac.signal } : undefined).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function (e) { throw e && e.name === "AbortError" ? new Error(t("Zeitüberschreitung", "timeout")) : e; })
      .finally(function () { clearTimeout(to); });
  }

  // LV95 -> WGS84 (Näherungsformel swisstopo, ~1 m)
  function wgs(E, N) {
    var y = (E - 2600000) / 1e6, x = (N - 1200000) / 1e6;
    var lo = 2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y * y * y;
    var la = 16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.0140 * x * x * x;
    return [lo * 100 / 36, la * 100 / 36];
  }

  /* ---------- Geometrie (LV95, Meter) ---------- */
  function flaeche(r) { var a = 0; for (var i = 0; i < r.length; i++) { var p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
  function vereinfachen(r) {
    var o = r.length > 400 ? r.filter(function (q, i) { return i % Math.ceil(r.length / 400) === 0; }) : r.slice(); if (o.length > 1 && o[0][0] === o[o.length - 1][0] && o[0][1] === o[o.length - 1][1]) o.pop();
    var geaendert = true;
    while (geaendert && o.length > 3) {
      geaendert = false;
      for (var i = 0; i < o.length; i++) {
        var a = o[(i - 1 + o.length) % o.length], b = o[i], c = o[(i + 1) % o.length];
        var ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]);
        var kreuz = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / Math.max(Math.hypot(c[0] - a[0], c[1] - a[1]), 1e-9);
        if (ab < 0.8 || bc < 0.01 || kreuz < 0.35) { o.splice(i, 1); geaendert = true; break; }
      }
    }
    if (flaeche(o) < 0) o.reverse();          // gegen den Uhrzeigersinn
    return o;
  }
  function innen(r, x, y) { var c = false; for (var i = 0, j = r.length - 1; i < r.length; j = i++) { if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; } return c; }
  // Baufeld: jede Kante um ihren Abstand nach innen versetzen (grosser Abstand vor südorientierten Kanten)
  function baufeld(r, ga_k, ga_g) {
    var n = r.length, linien = [];
    for (var i = 0; i < n; i++) {
      var p = r[i], q = r[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
      var nx = dy / L, ny = -dx / L;                       // Normale nach aussen (Ring im Gegenuhrzeigersinn)
      var d = (ga_g && ny < -Math.SQRT1_2) ? ga_g : ga_k;   // Aussenseite schaut nach Süden
      linien.push({ p: [p[0] - nx * d, p[1] - ny * d], v: [dx, dy], d: d });
    }
    var out = [];
    for (var k = 0; k < n; k++) {
      var A = linien[(k - 1 + n) % n], B = linien[k];
      var den = A.v[0] * B.v[1] - A.v[1] * B.v[0];
      if (Math.abs(den) < 1e-9) { out.push(B.p); continue; }
      var s = ((B.p[0] - A.p[0]) * B.v[1] - (B.p[1] - A.p[1]) * B.v[0]) / den;
      out.push([A.p[0] + A.v[0] * s, A.p[1] + A.v[1] * s]);
    }
    var ok = out.length >= 3 && flaeche(out) > 4 && out.every(function (pt) { return innen(r, pt[0], pt[1]); });
    return ok ? out : null;
  }

  /* ---------- Daten ---------- */
  function suche(q) {   // Strassenname vor Ort vor Hausnummer; Komma verwirrt den Suchdienst
    q = q.replace(/,/g, " ").replace(/\s+/g, " ").trim();
    var w = q.toLowerCase().split(" ").filter(Boolean), nr = w.filter(function (a) { return /^\d+[a-z]?$/.test(a); })[0], str = w.filter(function (a) { return !/^\d/.test(a); })[0];
    function abfrage(text) {
      return json("https://api3.geo.admin.ch/rest/services/api/SearchServer?type=locations&origins=address,parcel&sr=2056&limit=50&searchText=" + encodeURIComponent(text)).then(function (r) {
        return (r.results || []).filter(function (x) { return !/ ch [a-z]{2}$/.test(x.attrs.detail || "") || / ch zh$/.test(x.attrs.detail); }).map(function (x, i) {
          var l = x.attrs.label.replace(/<[^>]+>/g, ""), tk = l.toLowerCase().split(/[\s,]+/), hn = parseInt((l.match(/\s(\d+)/) || [])[1], 10);
          var st = !!str && tk.indexOf(str) >= 0, nm = !!nr && tk.indexOf(nr) >= 0, rest = w.filter(function (a) { return a !== str && a !== nr; });
          return { label: l, lat: x.attrs.lat, lon: x.attrs.lon, art: x.attrs.origin, ok: st && nm, st: st || !str, nm: nm || !nr, ort: !rest.length || rest.some(function (a) { return tk.indexOf(a) >= 0; }), s: (st ? 1000 : 0) + w.filter(function (a) { return a !== str && a !== nr && tk.indexOf(a) >= 0; }).length * 100 + (nm ? 50 : 0) - (nr && !nm && hn ? Math.min(40, Math.abs(hn - parseInt(nr, 10))) : 0) - i / 10 };
        }).sort(function (a, b) { return b.s - a.s; });
      });
    }
    return abfrage(q).then(function (rs) {
      if (str && nr && !rs.some(function (r) { return r.ok; })) return abfrage(str + " " + nr).then(function (r2) { return r2.concat(rs).sort(function (a, b) { return b.s - a.s; }); });   // z. B. Ort zuerst getippt
      return rs;
    }).then(function (rs) { var seen = {}; return rs.filter(function (r) { return !seen[r.label] && (seen[r.label] = 1); }).slice(0, 8); });
  }
  function parzelleAn(lat, lon) {
    var g = lon + "," + lat, ext = (lon - .001) + "," + (lat - .001) + "," + (lon + .001) + "," + (lat + .001);
    var u = "https://api3.geo.admin.ch/rest/services/api/MapServer/identify?geometryType=esriGeometryPoint&layers=all:ch.swisstopo-vd.amtliche-vermessung&tolerance=0&sr=4326&returnGeometry=false&imageDisplay=100,100,96&geometry=" + g + "&mapExtent=" + ext;
    return json(u).then(function (r) { var x = (r.results || [])[0]; if (!x) throw new Error("keine Parzelle"); return x.attributes || x.properties; });
  }
  function gleise(ring) {   // Gleise (swissTLM3D, Bahn) innerhalb der Parzelle = Bahngrund
    var r = ring.filter(function (q, i) { return i % Math.ceil(ring.length / 60) === 0; }); r = r.concat([r[0]]);
    var xs = r.map(function (q) { return q[0]; }), ys = r.map(function (q) { return q[1]; });
    return json("https://api3.geo.admin.ch/rest/services/api/MapServer/identify?geometryType=esriGeometryPolygon&tolerance=0&layers=all:ch.swisstopo.swisstlm3d-eisenbahnnetz&sr=2056&imageDisplay=100,100,96&returnGeometry=false&mapExtent=" + [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)].join(",") + "&geometry=" + encodeURIComponent(JSON.stringify({ rings: [r], spatialReference: { wkid: 2056 } })))
      .then(function (d) { return (d.results || []).some(function (x) { return (x.attributes || {}).verkehrsmittel === 100; }); }).catch(function () { return false; });
  }
  function oereb(egrid) { return json("https://maps.zh.ch/oereb/v2/extract/json?GEOMETRY=true&EGRID=" + encodeURIComponent(egrid)).then(function (r) { return r.GetExtractByIdResponse.Extract; }); }
  function bzo() {
    if (BZO) return Promise.resolve(BZO);
    var lf = json(ROOT + "assets/data/bzo-laufend.json").catch(function () { return {}; });   // festgesetzte, nicht genehmigte Revisionen (§§ 234 f. PBG)
    return Promise.all([json(ROOT + "assets/data/bzo.json"), lf]).then(function (r) { BZO = r[0]; LAUF = r[1] || {}; return BZO; });
  }

  /* ---------- Auswertung ---------- */
  var AMPEL = [
    [/Belastete|Gewaesserraum|Gewaesserabstand|Wald|Planungszone|Projektierungszone|Sicherheitszone/i, "rot"],
    [/Grundwasser|Baulinie|AenderungMitVorwirkung|Ueberlagernd|Leitung|Starkstrom|Gefahren|Denkmal|Schutzobjekt|Archaeolog|Archäolog|Inventar/i, "gelb"],
  ];
  function ampelFarbe(code, sub, legende) {
    if (/Laermempfindlich/i.test(code)) return /IV/.test(legende) ? "rot" : /III/.test(legende) ? "gelb" : "gruen";
    if (/Arealüberbauung zulässig/i.test(legende)) return "gruen";
    for (var i = 0; i < AMPEL.length; i++) if (AMPEL[i][0].test(code + " " + (sub || ""))) return AMPEL[i][1];
    return "info";
  }
  function auswerten(ex, b) {
    var re = ex.RealEstate, beschr = re.RestrictionOnLandownership || [];
    var gem = null;
    Object.keys(b).forEach(function (k) { if (norm(b[k].name) === norm(re.MunicipalityName)) gem = b[k]; });
    var zoneTxt = "", zone = null, zoneKey = "";
    function zonePasst(k, c) { var a = norm(k), b = norm(c); return a === b || a === b.replace(/g$/, "") || a.replace(/g$/, "") === b || (a.indexOf(b) === 0 && /^\s/.test(k.slice(c.length))); }
    // Grundnutzung: Eintrag mit Zonencode in Klammern bevorzugen (grösster Flächenanteil); manche Gemeinden liefern Erklärungssätze
    var gn = beschr.filter(function (r) { return /Grundnutzung/.test(r.Theme.SubCode || "") && r.Theme.code === "ch.Nutzungsplanung"; });
    gn.sort(function (x, y) { var cx = /\([^)]{1,14}\)\s*$/.test(txt(x.LegendText)) ? 1 : 0, cy = /\([^)]{1,14}\)\s*$/.test(txt(y.LegendText)) ? 1 : 0; return (cy - cx) || ((y.AreaShare || 0) - (x.AreaShare || 0)); });
    var gross = gn.filter(function (r) { return (r.AreaShare || 0) > 0.5 * (re.LandRegistryArea || 0); })[0];   // überwiegende Fläche gilt, auch ohne Zonenkürzel (z. B. Gewässer)
    if (gross) gn = [gross].concat(gn.filter(function (r) { return r !== gross; }));
    if (gn.length) zoneTxt = txt(gn[0].LegendText).replace(/\s*\(\)\s*$/, "");
    var m = zoneTxt.match(/\(([^)]{1,14})\)\s*$/), kurz = m ? m[1] : "";
    if (!kurz) { var m2 = zoneTxt.match(/\b((?:WG|W|L|E|Z|K)\s?\d+(?:[.\/]\d+)?[A-Z]?)\b/); kurz = m2 ? m2[1] : zoneTxt; }
    if (zoneTxt.length > 70) zoneTxt = zoneTxt.slice(0, 68) + " …";
    // mehrere Zonen auf der Parzelle: Anteile merken
    var teilzonen = gn.map(function (r) {
      var lt = txt(r.LegendText), mm = lt.match(/\(([^)]{1,14})\)\s*$/), code = mm ? mm[1] : "", zz = null, kk = "";
      if (gem && code) [function (k2) { return norm(k2) === norm(code); }, function (k2) { return zonePasst(k2, code); }].forEach(function (f) { Object.keys(gem.zonen).forEach(function (k2) { if (!zz && f(k2)) { zz = gem.zonen[k2]; kk = k2; } }); });
      var ringe = []; (r.Geometry || []).forEach(function (g2) { var sf = g2.Surface || g2.surface; if (!sf || !sf.coordinates) return; if (sf.type === "MultiPolygon") sf.coordinates.forEach(function (pl) { ringe.push(pl[0]); }); else ringe.push(sf.coordinates[0]); });
      return { text: lt, code: code || lt.slice(0, 30), anteil: r.AreaShare || 0, zone: zz, key: kk, ringe: ringe };
    }).filter(function (x, i, arr) { return arr.findIndex(function (y) { return y.code === x.code; }) === i; });
    if (gem) Object.keys(gem.zonen).forEach(function (k) { if (norm(k) === norm(kurz)) { zone = gem.zonen[k]; zoneKey = k; } });
    if (gem && !zone) Object.keys(gem.zonen).forEach(function (k) { if (!zone && zonePasst(k, kurz)) { zone = gem.zonen[k]; zoneKey = k; } });
    if (!zone && /strasse|verkehr|\bHLS\b|gewässer|wald|landwirtschaft|freihalte|reserve|bahn/i.test(zoneTxt)) zone = { wohnen: false, q: "kt", hinweis: zoneTxt.replace(/\s*\([^)]*\)\s*$/, "") + t(": keine Bauzone für Wohnen.", ": not a residential building zone.") };   // Nichtbauzone ohne Tabelleneintrag
    // Hauptzone: grösster Anteil unter den erfassten Bauzonen mit Wohnen (z. B. Dorfzone neben Landwirtschaftszone)
    var bau = teilzonen.filter(function (x) { return x.zone && x.zone.wohnen !== false; }).sort(function (x, y) { return y.anteil - x.anteil; })[0];
    if (bau && (!zone || zone.wohnen === false) && bau.anteil >= Math.min(300, 0.1 * (re.LandRegistryArea || 0))) { zone = bau.zone; zoneKey = bau.key; zoneTxt = bau.text; }
    var eintraege = beschr.map(function (r) {
      var leg = txt(r.LegendText);
      return { thema: txt(r.Theme.Text), code: r.Theme.code || r.Theme.Code || "", sub: r.Theme.SubCode || "", legende: leg, farbe: ampelFarbe(r.Theme.code || "", r.Theme.SubCode, leg),
               anteil: r.PartInPercent, laenge: r.LengthShare, geo: r.Geometry, docs: (r.LegalProvisions || []).map(function (d) { return { t: txt(d.Title), u: txt(d.TextAtWeb) }; }) };
    });
    // Doppelte (gleiche Legende) zusammenfassen
    var seen = {}; eintraege = eintraege.filter(function (e) { var k = e.code + e.legende; if (seen[k]) { seen[k].geo = (seen[k].geo || []).concat(e.geo || []); return false; } seen[k] = e; return true; });
    var lim = re.Limit || re.limit || {}, polys = lim.type === "MultiPolygon" ? (lim.coordinates || []) : [lim.coordinates || []];
    polys = polys.filter(function (pl) { return pl && pl[0] && pl[0].length > 2; }).sort(function (x, y) { return Math.abs(flaeche(y[0])) - Math.abs(flaeche(x[0])); });   // mehrteilige Parzelle: grösster Teil
    var grenze = polys.length ? polys[0][0] : [], loecher = polys.length ? polys[0].slice(1) : [];
    var nichtBau = teilzonen.some(function (x) { return !x.zone || x.zone.wohnen === false; });
    var bauRinge = teilzonen.length > 1 && nichtBau ? [].concat.apply([], teilzonen.filter(function (x) { return x.zone && x.zone.wohnen !== false; }).map(function (x) { return x.ringe; })) : null;
    var bahn = eintraege.some(function (e) { return e.code === "ch.BelasteteStandorteOeffentlicherVerkehr"; });   // Kataster belasteter Standorte öV: nur auf Bahngrund
    return { teileN: polys.length, loecher: loecher, bahn: bahn, datum: ex.CreationDate, teilzonen: teilzonen, bauRinge: bauRinge && bauRinge.length ? bauRinge : null, re: re, gem: gem, zone: zone, zoneKey: zoneKey, zoneTxt: zoneTxt, eintraege: eintraege, grenze: grenze, nicht: (ex.NotConcernedTheme || []).length, pdf: "https://maps.zh.ch/oereb/v2/extract/pdf?EGRID=" + re.EGRID };
  }
  function kennwerte(a) {
    var A = a.re.LandRegistryArea, z = a.zone || {}, k = { A: A };
    var ring = a.grenze.length ? vereinfachen(a.grenze) : null;
    k.ring = ring;
    if (ring && (z.ga_k || z.ga_g)) {
      k.bf = baufeld(ring, z.ga_k || z.ga_g, z.ga_g || null);
      if (k.bf) k.bfA = flaeche(k.bf);
    }
    if (z.wohnen === false) { k.keinWohnen = true; return k; }
    k.hoehe = z.fh || z.gh || (z.vg ? z.vg * GH : null);
    k.geschosse = z.vg ? Math.min(z.vg, nHoehe(z, k.hoehe)) : (k.hoehe ? nHoehe(z, k.hoehe) : null);
    if (z.az) { k.gf = z.az * A; k.dichte = "AZ " + Math.round(z.az * 100) + " %"; }
    else if (z.bmz) { k.bm = z.bmz * A; k.gf = k.bm / GH; k.dichte = "BMZ " + z.bmz + " m³/m²"; }
    else if (z.uez && k.geschosse) { k.gf = z.uez * A * k.geschosse; k.dichte = "ÜZ " + Math.round(z.uez * 100) + " %"; }
    else if (ohneZiffer(z) && k.bfA && k.geschosse) {     // Kernzonen: keine Dichteziffer – Baufeld × Geschosse als Obergrenze
      k.gf = k.bfA * k.geschosse; k.baufeldModus = true; k.baufeldAuto = z.gf_modus !== "baufeld"; k.dichte = t("keine Ziffer – Grundmasse", "no ratio – basic dimensions");
    }
    // Parzelle in mehreren Zonen: Geschossfläche je Zone nach Flächenanteil (Nichtbauzonen zählen 0)
    if (a.teilzonen && a.teilzonen.length > 1 && k.gf) {
      var summe = 0, teile2 = [];
      a.teilzonen.forEach(function (tz) {
        var zz = tz.zone, gfT = 0;
        if (zz && zz.wohnen !== false) gfT = zz.az ? zz.az * tz.anteil : zz.bmz ? zz.bmz * tz.anteil / GH : (ohneZiffer(zz) && k.bfA ? k.bfA * (tz.anteil / A) * (zz.vg || k.geschosse || 1) : 0);
        summe += gfT; teile2.push({ code: tz.key || tz.code, anteil: tz.anteil, gf: gfT, erfasst: !!zz });
      });
      k.gf = summe; k.teilzonen = teile2; k.dichte = t("anteilig aus ", "weighted from ") + teile2.length + t(" Zonen", " zones");
    }
    if (k.gf && !z.bmz && (z.attika || z.dg) && k.geschosse) {
      var dA = dachAnteil(z, z.dachform === "sattel" || /Giebel/i.test((a.gem || {}).dach || "") ? "sattel" : "attika", a.gem), fr = dgFrei(z, k);
      k.dgPlus = Math.min(fr, k.gf / (z.vg || k.geschosse) * dA); k.dgAnteil = dA;
      if (z.ug && fr !== Infinity) k.ugFrei = fr;
    }
    if (k.gf) {
      k.hnf = (k.gf + (k.dgPlus || 0)) * EFF;
      var nwf = NWF[standard], schnitt = 0; Object.keys(MIX).forEach(function (t2) { schnitt += MIX[t2] * nwf[t2]; });
      k.whg = Math.max(1, Math.floor(k.hnf / schnitt)); k.schnitt = schnitt;
      if (k.geschosse) k.fuss = k.gf / k.geschosse;
    }
    return k;
  }

  /* ---------- Erklärungen zum Baurecht (Info-Symbol) ---------- */
  var INFO = {
    az: t("Ausnützungsziffer (AZ): Verhältnis der anrechenbaren Geschossfläche (Vollgeschosse sowie anrechenbare Dach- und Untergeschosse) zur anrechenbaren Grundstücksfläche. Beispiel: AZ 50 % auf 1’000 m² ergibt 500 m² Geschossfläche. Grundlage: § 255 PBG, Wert aus der BZO der Gemeinde.", "Floor area ratio: chargeable floor area divided by plot area (§ 255 PBG)."),
    bmz: t("Baumassenziffer (BMZ): zulässiges oberirdisches Bauvolumen in m³ pro m² anrechenbarer Grundstücksfläche. Beispiel: BMZ 2.0 auf 1’000 m² ergibt 2’000 m³ – bei rund 3 m Geschosshöhe etwa 670 m² Geschossfläche. Grundlage: § 258 PBG, Wert aus der BZO.", "Building volume ratio: above-ground volume per m² of plot (§ 258 PBG)."),
    uez: t("Überbauungsziffer (ÜZ): Anteil der Grundstücksfläche, der von Gebäuden überdeckt werden darf (Fussabdruck). Grundlage: § 256 PBG, Wert aus der BZO.", "Site coverage ratio (§ 256 PBG)."),
    geschosse: t("Vollgeschosse (VG) zählen voll. Dachgeschosse (DG) liegen im Dachraum eines Schrägdachs, Attikageschosse sind auf dem Flachdach von der Fassade zurückversetzt. Anrechenbare Untergeschosse ragen deutlich über das Terrain. Die zulässige Zahl legt die BZO fest (Definitionen §§ 275 ff. PBG).", "Full storeys, attic/penthouse and basement storeys as defined in §§ 275 ff. PBG and the municipal code."),
    fh: t("Fassadenhöhe: grösster Höhenunterschied zwischen dem massgebenden Terrain und der Schnittlinie der Fassade mit der Dachfläche (Harmonisierung der Baubegriffe, IVHB). Giebelseitig bei Schrägdächern und bei Attikageschossen gelten höhere Werte. Ältere BZO verwenden noch die Gebäudehöhe. Grundlage: PBG/ABV, Werte aus der BZO.", "Facade height per harmonised building terms (IVHB)."),
    laenge: t("Gebäudelänge: längere Seite des kleinsten Rechtecks, welches das Gebäude umschliesst. Die BZO begrenzt sie je Zone; bei Arealüberbauungen ist oft mehr möglich.", "Building length: longer side of the smallest enclosing rectangle; limited per zone."),
    abstand: t("Grenzabstand: Mindestabstand des Gebäudes zur Parzellengrenze. Viele Gemeinden unterscheiden einen grossen Grundabstand vor der Hauptwohnseite (meist gegen Süden) und einen kleinen an den übrigen Seiten. Bei langen Fassaden kommt ein Mehrlängenzuschlag dazu. Grundlage: §§ 260 ff. PBG, ABV und BZO.", "Boundary distance: §§ 260 ff. PBG and municipal code; larger distance in front of the main (south) facade."),
    gruen: t("Grünflächenziffer: Mindestanteil der Grundstücksfläche, der als natürliche oder bepflanzte Fläche erhalten bleiben muss (keine Gebäude, Plätze oder Abstellflächen). Grundlage: PBG, Wert aus der BZO.", "Minimum share of green space on the plot."),
    dgfrei: t("Im Kanton Zürich zählen Dach-, Attika- und Untergeschosse nur an die Ausnützung, soweit sie je Geschoss die Fläche übersteigen, die sich bei gleichmässiger Verteilung der zulässigen Geschossfläche auf die Vollgeschosse ergibt (§ 255 Abs. 3 PBG, bisher Abs. 2). Ein Attika- oder Dachgeschoss über voll ausgenützten Vollgeschossen kommt damit in aller Regel anrechnungsfrei dazu. Das gilt nicht bei der Baumassenziffer (dort zählt das ganze oberirdische Volumen).", "In Zurich, attic and basement floors only count towards the floor area ratio above the per-storey share (§ 255 para. 3 PBG)."),
    gf: t("Maximale Geschossfläche: aus Dichteziffer und Grundstücksfläche abgeleitet. Das ist das zentrale Mass für das Potenzial der Parzelle – Arealüberbauungs- oder Gewerbeboni sind nicht eingerechnet.", "Maximum floor area derived from the density ratio and plot area."),
    baufeld: t("Baufeld: Fläche, auf der ein Gebäude stehen darf – Parzelle abzüglich Grenzabstände, Vorzone zur Strasse (Annahme 6 m) und Flächen vor Baulinien. Vereinfachte Ersteinschätzung (ohne Mehrlängenzuschlag, Näherbaurechte oder Gebäudeabstände zu Nachbarn).", "Permitted building envelope (simplified)."),
    whg: t("Wohnungsschätzung: Hauptnutzfläche rund 78 % der Geschossfläche, geteilt durch die mittlere Wohnungsgrösse des gewählten Ausbaustandards (Mix 2.5 / 3.5 / 4.5 / 5.5 Zi.). Mindestflächen nach dem Wohnungs-Bewertungs-System (WBS) des Bundesamts für Wohnungswesen.", "Estimate based on usable area and average unit size."),
    standard: t("Ausbaustandard: bestimmt die Wohnungsgrössen pro Typ (einfach – mittel – gehoben, z. B. 3.5 Zi. 70 / 82 / 100 m²). Das Volumen und die zulässige Geschossfläche ändern sich nicht – aber bei gleicher Fläche gibt es mit «einfach» mehr und kleinere, mit «gehoben» weniger und grössere Wohnungen. Er wirkt auf die Wohnungsschätzung, den Wohnungsmix und das PDF. Die Werte sind vorläufig und werden mit apb-Studien kalibriert.", "Fit-out standard sets unit sizes per type; it changes the number of apartments, not the massing."),
    score: t("Punktzahl der Setzung (0–100): Bewertung der Variante nach festen Regeln – Ausnützung der zulässigen Geschossfläche (25 %), Bezug zur Strasse mit Vorplatz und Zugang (16 %), Luft zu den Nachbarn (14 %), Lage im Norden der Parzelle (12 %), Hauptfassaden nach Süden (13 %), besonnter Aussenraum im Süden (12 %), Kompaktheit (8 %). Höher ist besser; die Punktzahl vergleicht Varianten untereinander und ist keine Bewilligungsaussage.", "Siting score (0–100) from fixed weighted rules; compares options, not a permit statement."),
    areal: t("Arealüberbauung: Bei grösseren zusammenhängenden Flächen und besonders guter Gestaltung erlaubt die BZO Abweichungen von der Regelbauweise, etwa mehr Ausnützung, Geschosse oder Gebäudelänge. Grundlage: §§ 69 ff. PBG.", "Special development with bonuses (§§ 69 ff. PBG).")
  };
  var INFO_OEREB = [
    [/Baulinie/i, t("Baulinien begrenzen die Überbauung gegenüber Strassen, Wegen oder anderen Anlagen. Zwischen Baulinie und Verkehrsanlage dürfen grundsätzlich keine Gebäude erstellt werden (§§ 96 ff. PBG).", "Building lines limit construction towards streets (§§ 96 ff. PBG).")],
    [/Vorwirkung/i, t("Eine neue Planung ist festgesetzt, aber noch nicht rechtskräftig. Sie gilt bereits mit Vorwirkung: Bauvorhaben dürfen ihr nicht widersprechen. Für das Potenzial sind deshalb die neuen Regeln massgebend.", "A new plan applies in advance (pre-effect).")],
    [/Empfindlichkeit|Laerm/i, t("Lärmempfindlichkeitsstufe nach Lärmschutz-Verordnung (LSV): ES II für reine Wohnzonen (strengere Grenzwerte), ES III für gemischte Zonen, ES IV für Industrie. An lärmigen Lagen braucht jede Wohnung eine ruhige Seite.", "Noise sensitivity level under the Noise Abatement Ordinance (LSV).")],
    [/Arealüberbauung/i, t("Arealüberbauung zulässig: Ab einer Mindestfläche (BZO) sind Boni gegenüber der Regelbauweise möglich – bei besonders guter Gestaltung (§§ 69 ff. PBG).", "Special development permitted.")],
    [/Grundnutzung/i, t("Grundnutzung: Die Zone des Zonenplans. Welche Masse gelten (Dichte, Höhe, Abstände), regelt die Bau- und Zonenordnung (BZO) der Gemeinde.", "Basic zoning; rules set by the municipal code.")],
    [/ueberlagernd|überlagernd/i, t("Überlagernde Festlegung: ergänzt die Grundnutzung, z. B. Gestaltungsplan, Kernzonenplan, Aussichtsschutz oder Arealüberbauung.", "Overlay designation.")],
    [/Belastete/i, t("Belasteter Standort (Altlasten): Bei Bauvorhaben sind Abklärungen und allenfalls Sanierungen nötig.", "Contaminated site.")],
    [/Grundwasser/i, t("Grundwasserschutz: Einschränkungen für Untergeschosse, Bohrungen (Erdsonden) und gewisse Nutzungen.", "Groundwater protection.")],
    [/Gewaesser|Gewässer/i, t("Gewässerraum: Freihaltebereich entlang von Gewässern, in dem grundsätzlich nur standortgebundene Anlagen zulässig sind.", "Riparian zone.")],
    [/Wald/i, t("Waldabstand: Gegenüber Wald gilt in der Regel ein Abstand von 30 m (Waldabstandslinien).", "Forest distance.")]
  ];
  function infoOereb(e) { var x = INFO_OEREB.filter(function (r) { return r[0].test(e.code + " " + e.sub + " " + e.legende + " " + e.thema); })[0]; return x ? x[1] : ""; }
  function iKnopf(txt) { return txt ? '<button type="button" class="pz-i" aria-expanded="false" aria-label="' + t("Erklärung", "Explanation") + '">i</button><span class="pz-info" hidden>' + esc(txt) + "</span>" : ""; }
  root.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".pz-i"); if (!b) return;
    var inf = b.nextElementSibling && b.nextElementSibling.classList.contains("pz-info") ? b.nextElementSibling : (b.closest(".pz-kv") || b.parentNode).querySelector(".pz-info"), auf = b.getAttribute("aria-expanded") !== "true";
    if (!inf) return;
    b.setAttribute("aria-expanded", auf); inf.hidden = !auf;
  });

  /* ---------- Rechenweg und Annahmen (Nachvollziehbarkeit) ---------- */
  function rechenweg(a, k, v) {
    var z = a.zone || {}, g = a.gem || {}, A = a.re.LandRegistryArea, R = aktuellR, rows = [];
    var dat = a.datum ? new Date(a.datum).toLocaleDateString("de-CH") : "";
    rows.push([t("Grundstücksfläche", "Plot area"), zahl(A) + " m²", "amt", t("Grundbuchfläche gemäss ÖREB-Auszug", "Land register area (PLR extract)") + (dat ? " vom " + dat : "")]);
    rows.push([t("Zone", "Zone"), a.zoneTxt || "–", "amt", t("ÖREB-Kataster Kanton Zürich, Grundnutzung", "PLR cadastre, basic zoning")]);
    if (z.rev) {
      var wt = function (x) { return x == null ? "–" : Array.isArray(x) ? Math.round(x[0] * 100) / 100 + " / " + x[1] + " m" : typeof x === "number" ? zahl(x, x % 1 ? 2 : 0) : String(x); };
      var MT = { geltend: t("geltende BZO massgebend", "code in force governs"), revision: t("Revision massgebend (strenger)", "revision governs (stricter)"), beide: t("beide gleich", "both equal"), kein: t("Bonus nur in der Revision – nicht angerechnet", "bonus only in the revision – not applied") };
      rows.push([t("Revision (Vorwirkung)", "Revision (pre-effect)"), z.rev.name, "bzo", t("Je Regel gilt der strengere Wert: Ziffern, Höhen, Längen, Geschosse das Minimum, Abstände das Maximum; Boni nur, wenn die geltende BZO sie gewährt (§§ 234 f. PBG). Auslegung – mit dem Bauamt klären.", "Per rule the stricter value applies (§§ 234 f. PBG).")]);
      z.rev.tab.forEach(function (r) { rows.push(["· " + (REVFN[r[0]] || r[0]), t("geltend ", "in force ") + wt(r[1]) + " · Revision " + wt(r[2]), "bzo", MT[r[3]]]); });
      z.rev.nv.forEach(function (x) { rows.push(["· " + t("Hinweis Revision", "Revision note"), t("nicht vergleichbar / nur Text", "not comparable / text only"), "ann", x]); });
    }
    if (a.zone) rows.push([t("Zonenwerte", "Zoning values"), "BZO " + (g.name || "") + ((z.artikel || g.artikel) ? ", " + (z.artikel || g.artikel) : ""), "bzo", (g.stand || "") + (rsText(g, z.rev) ? " · " + rsText(g, z.rev) : "") + " · " + (g.quelle || "")]);
    if (k.gf) {
      var f = z.az ? zahl(A) + " m² × AZ " + Math.round(z.az * 100) + " % = " + zahl(k.gf) + " m²"
        : z.bmz ? zahl(A) + " m² × BMZ " + z.bmz + " = " + zahl(k.bm) + " m³ ÷ " + GH + " m = " + zahl(k.gf) + " m²"
        : k.baufeldModus ? t("Baufeld ", "Envelope ") + zahl(k.bfA) + " m² × " + k.geschosse + " VG = " + zahl(k.gf) + " m² (" + t("Zone ohne Ziffer", "zone without ratio") + ")"
        : zahl(A) + " m² × ÜZ " + Math.round(z.uez * 100) + " % × " + k.geschosse + " " + t("Geschosse", "storeys") + " = " + zahl(k.gf) + " m²";
      if (k.teilzonen) f = k.teilzonen.map(function (x) { return x.code + ": " + zahl(x.gf) + " m²"; }).join(" + ") + " = " + zahl(k.gf) + " m²";
      rows.push([t("Geschossfläche max.", "Max. floor area"), f, "calc", (k.teilzonen ? t("anteilig nach Zonenflächen (ÖREB); ", "weighted by zone areas; ") : "") + t("ohne Boni (Arealüberbauung, Gewerbe)", "without bonuses")]);
    }
    if (k.hoehe) rows.push([t("Geschosse im Modell", "Storeys in model"), (z.vg ? "min(" + z.vg + " VG; " + zahl(k.hoehe, 1) + " m ÷ " + GH + " m)" : "(" + zahl(k.hoehe, 1) + " m − " + SOCKEL + " m) ÷ " + GH + " m") + " = " + k.geschosse, "calc", z.vg ? t("Vollgeschosse aus BZO, begrenzt durch die Fassadenhöhe", "full storeys limited by facade height") : t("BZO ohne Geschosszahl: Fassaden- bzw. Gebäudehöhe abzüglich Reserve für Sockel und Dachrand (Annahme)", "no storey number: height minus plinth/parapet reserve (assumption)")]);
    rows.push([t("Geschosshöhe", "Storey height"), GH.toFixed(1) + " m", "ann", t("Rohbau, für Höhe und Baumasse", "for height and volume")]);
    if (R) rows.push([t("Zulässiges Baufeld", "Permitted envelope"), "ca. " + zahl(R.flaeche) + " m²", "calc", t("Parzelle minus Grenzabstand ", "Plot minus boundary distance ") + (z.ga_k ? zahl(z.ga_k, 1) + " m" : "–") + (z.ga_g ? t(" / gross ", " / large ") + zahl(z.ga_g, 1) + (R.gDir ? t(" m auf der Seite ", " m on side ") + seiteName(R.gDir) + t(" (Seite frei wählbar laut BZO, vom Tool die mit dem grössten Baufeld gewählt" + (feld(a, "grosser_abstand_frei") === "strasse" ? "; an der Strasse gilt nur der Strassenabstand" : "") + ")", " (side freely selectable, tool picks the largest envelope)") : t(" m vor südorientierten Grenzen", " m in front of south-facing boundaries")) : "") + t(", Vorzone zur Strasse, hinter Baulinien (ÖREB)", ", forecourt to the street, behind building lines (PLR)")]);
    if (R) { var gk = z.ga_k || 3.5, gg = z.ga_g || gk; rows.push([t("Abstand zwischen eigenen Bauten", "Distance between own buildings"), zahl(gk, 1) + " m + " + zahl(gg, 1) + " m = " + zahl(gk + gg, 1) + " m", "calc", t("§ 271 PBG: Summe der beidseitig nötigen Grenzabstände, als läge eine Grenze dazwischen – vor der Hauptseite der grosse, gegenüber der kleine Abstand, je mit Mehrlängenzuschlag" + (R.hoch ? "; Bauten mehr als 20 m hinter der Strasse mindestens " + zahl(R.hoch, 1) + " m je Seite (§ 270 Abs. 2 PBG, Auslegung)" : "") + ". Gilt für Zeilen, Kombinationen und Siedlungen.", "§ 271 PBG: sum of the boundary distances required on both sides, as if a boundary lay between them (large one in front of the main facade).")]); }
    if (R && R.hoch) rows.push([t("Kantonaler Mindestabstand", "Cantonal minimum distance"), "3.5 m + (" + zahl(R.hoehe270, 1) + " m − 12 m) = " + zahl(R.hoch, 1) + " m", "calc", t("§ 270 Abs. 2 PBG: Ab 12 m Höhe wächst der Mindestabstand weiter hinten und rückwärtig um die Mehrhöhe (höchstens 16.5 m); seitlich innerhalb von 20 m ab der Strasse bleiben 3.5 m. Gerechnet mit der zulässigen Fassadenhöhe (Attika zurückversetzt nicht eingerechnet); Strassengrenze als Ersatz für die Verkehrsbaulinie – Auslegung, mit dem Bauamt klären.", "§ 270 para. 2 PBG: above 12 m height the minimum distance grows by the extra height (max. 16.5 m), except laterally within 20 m of the street.")]);
    if (R && (R.sperr || R.nLinien)) rows.push([t("Linien und Sperrflächen (ÖREB)", "Lines and no-build areas (PLR)"), (R.nLinien ? R.nLinien + (R.nLinien === 1 ? t(" Linie", " line") : t(" Linien", " lines")) : "") + (R.sperr ? (R.nLinien ? " · " : "") + R.sperr + t(" Gewässerraum-Fläche(n)", " riparian area(s)") : ""), "amt", t("Baulinien (§ 96 ff. PBG), Waldabstandslinien (§ 262 PBG) und Gewässerabstandslinien (§ 67 PBG) dürfen nicht überschritten werden; im Gewässerraum nur standortgebundene Anlagen (Art. 41c GSchV). " + (R.sperrGeplant ? "Der Gewässerraum ist erst geplant (Änderung ohne Vorwirkung). Bis zur Festlegung gilt beidseits ein Streifen von 8 m plus Gerinnesohle (bei Sohle über 12 m und Seen über 0.5 ha: 20 m; Übergangsbestimmungen GSchV zur Änderung vom 4. Mai 2011, Abs. 2). Das Tool nimmt die geplante Fläche als Näherung – Auslegung, mit dem Bauamt klären. " : "") + "Die verbotene Seite einer Linie bestimmt das Werkzeug als den kleineren Parzellenteil – Auslegung, im Plan prüfen.", "Building, forest and water distance lines may not be crossed; riparian zones are excluded. Forbidden side = smaller part of the plot (check the plan).")]);
    if (R && R.nahe && R.nahe.length) rows.push([t("Nachbarbauten nahe der Grenze", "Neighbours close to boundary"), R.nahe.length + " " + t("Gebäude", "buildings") + " (" + R.nahe.map(function (x) { return zahl(x.abst, 1) + " m"; }).join(", ") + ")", "calc", t("§ 274 PBG: Abstand zum Nachbargebäude = eigener Grenzabstand + 3.5 m; im Baufeld berücksichtigt (Gebäude aus der amtlichen Vermessung, Kleinbauten < 50 m² ausgenommen)", "§ 274 PBG: own boundary distance + 3.5 m to the neighbouring building")]);
    var nBl = R ? R.kanten.filter(function (e) { return e.baulinie; }).length : 0;
    rows.push([t("Strassenabstand", "Street setback"), (z.vorzone != null ? z.vorzone : VORZONE) + " m" + (nBl ? t(" · an " + nBl + " Kante(n) Baulinie", " · building line on " + nBl + " edge(s)") : ""), z.vorzone != null ? "bzo" : "calc", t("§ 265 PBG: 6 m gegenüber Strassen, wo Baulinien fehlen; wo eine Baulinie besteht, gilt nur sie", "§ 265 PBG: 6 m from streets where no building line exists; otherwise the building line governs") + (R && R.baulinienIgnoriert ? t(" – Baulinien hier nicht eindeutig zuordenbar, daher 6 m gerechnet", " – building lines ambiguous, 6 m used") : "")]);
    rows.push([t("Gebäudetiefe", "Building depth"), TIEFE + " m · " + t("Punkthaus ", "point block ") + PUNKT + " × " + PUNKT + " m", "ann", t("Startwerte des Generators, im Entwurf veränderbar", "generator start values")]);
    var neu = ivhb(g, z);
    rows.push([t("Dach-/Attikageschoss", "Attic storey"), (neu ? Math.round((TIEFE - GH) / TIEFE * 100) + " % (Attika) / 65 % (DG)" : "60 % (Attika) / 55 % (DG)"), "ann", neu ? t("Harmonisierte BZO: Attika nur an den Traufseiten um ½ Höhe zurückversetzt (§ 275 Abs. 4 PBG), Kniestock bis 1.5 m (§ 275 Abs. 2 PBG)", "harmonised code: attic set back by half its height on the eaves sides only (§ 275 para. 4 PBG)") : t("Anteil der Geschossfläche des darunterliegenden Geschosses (BZO vor der Harmonisierung)", "share of the storey below")]);
    if (k.dgPlus) rows.push([t("Dach/Attika anrechnungsfrei", "Attic not counted"), t("bis ", "up to ") + (isFinite(dgFrei(z, k)) ? zahl(dgFrei(z, k)) + " m² " + t("je Geschoss", "per storey") + " (" + zahl(k.gf) + " ÷ " + (z.vg_bzo || z.vg || k.geschosse) + t(" zulässige VG)", " permitted storeys)") : t("ohne Ziffer frei", "free")), "calc", t("§ 255 Abs. 3 PBG: Dach-, Attika- und Untergeschosse zählen nur, soweit sie je Geschoss die gleichmässig auf die Vollgeschosse verteilte Ausnützung übersteigen (VB.2020.00319)", "§ 255 para. 3 PBG: attic and basement floors count only above the per-storey share of the permitted floor area")]);
    rows.push([t("Hauptnutzfläche", "Usable area"), "GF × " + Math.round(EFF * 100) + " %", "ann", t("Abzug für Wände, Erschliessung, Technik", "deduction for walls, circulation")]);
    var nw = NWF[standard];
    rows.push([t("Wohnungsgrössen", "Unit sizes"), "2.5: " + nw["2.5"] + " · 3.5: " + nw["3.5"] + " · 4.5: " + nw["4.5"] + " · 5.5: " + nw["5.5"] + " m²", "ann", t("Ausbaustandard ", "Standard ") + standard + t("; Mindestflächen gemäss WBS 2015 (BWO), Werte bis zur Kalibrierung mit apb-Studien vorläufig", "; minima per WBS 2015")]);
    rows.push([t("Wohnungsmix (Start)", "Unit mix (start)"), "30 / 40 / 25 / 5 %", "ann", t("einstellbar", "adjustable")]);
    if (v && v.bestandN) rows.push([t("Aufstockung", "Extension"), t("Bestand ca. ", "Existing approx. ") + zahl(v.gf - v.neuGF) + " m² + " + zahl(v.fuss) + " m² × (" + (v.n - v.bestandN) + (v.dg ? " + " + v.dg : "") + ") = " + zahl(v.gf) + " m²", "calc", t("Bestandesfläche aus GWR (Grundfläche × Geschosse); zulässige Zusatzgeschosse aus Vollgeschosszahl, Höhe und Ausnützung", "existing area from the federal register")]);
    else if (v) rows.push([t("Gewähltes Volumen", "Selected massing"), zahl(v.fuss) + " m² × (" + v.n + (v.dg ? " + " + v.dg : "") + ") = " + zahl(v.gf) + " m²", "calc", t("anrechenbar ", "chargeable ") + zahl(v.agf || v.gf) + " m² = " + Math.round(v.aus * 100) + t(" % der zulässigen Geschossfläche", " % of permitted floor area") + (v.dgFrei > 1 ? t("; davon nicht anrechenbar im Dach/Attika ", "; not chargeable in attic ") + zahl(v.dgFrei) + " m²" : "")]);
    if (z.mlz && z.mlz[0]) rows.push([t("Mehrlängenzuschlag", "Extra-length surcharge"), Math.round(z.mlz[0] * 100) / 100 === 0.33 ? "⅓" : String(z.mlz[0]).replace("0.25", "¼").replace("0.2", "⅕"), "bzo", t("der Fassadenlänge über ", "of facade length beyond ") + (z.mlz[1] || 12) + " m" + (z.mlz_max ? ", max. +" + z.mlz_max + " m" : "") + (z.ga_max ? t(", Abstand höchstens ", ", distance max. ") + z.ga_max + " m" : "") + t(" – im Generator je Fassade geprüft (ABV §§ 21 ff.)", " – checked per facade")]);
    return rows;
  }
  var NICHT_BERUECKSICHTIGT = [
    t("Boni für Arealüberbauung oder Gewerbe (nur als Hinweis)", "Bonuses for special development or commercial use (note only)"),
    t("Näherbaurechte (nur als Hebel), feuerpolizeiliche Abstände, Mehrlängenzuschlag in Gemeinden ohne erfasste Werte", "Proximity rights (lever only), fire distances"),
    t("Kernzonen, Zonen für öffentliche Bauten, Gestaltungs- und Sondernutzungspläne", "Core zones, public building zones, design plans"),
    t("Lärmgrenzwerte und Parkierung (nur als Hinweis); Waldgrenze ohne Waldabstandslinie und Gewässer ohne festgelegten Gewässerraum (dann gelten Übergangsbestimmungen – im Plan prüfen)", "Noise limits and parking (note only); forest boundaries without distance line and waters without set riparian zone"),
    t("Terrain: gerechnet wird auf ebenem Gelände. Am Hang gilt die Höhe ab massgebendem Terrain (§ 5 ABV); Untergeschosse am Hang nur als Hebel", "Terrain assumed flat; on slopes heights are measured from the relevant terrain (§ 5 ABV)"),
    t("Unterscheidung Strasse/Weg: gerechnet werden immer 6 m Strassenabstand (gegenüber Wegen 3.5 m, § 265 PBG)", "Street vs path: always 6 m street setback (3.5 m to paths, § 265 PBG)"),
    t("Gestaltungsvorschriften (Dachform, Materialien, Einordnung) und Ermessensentscheide der Baubehörde", "Design rules and discretionary decisions of the authority")
  ];
  function rechenwegHTML(a, k, v) {
    return '<details class="pz-rw"><summary>' + t("Rechenweg und Annahmen", "Calculation and assumptions") + "</summary>" +
      '<table class="pz-tab pz-rw-tab"><tbody>' + rechenweg(a, k, v).map(function (r) { return "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + " " + marke(r[2]) + "<small>" + esc(r[3]) + "</small></td></tr>"; }).join("") + "</tbody></table>" +
      '<p class="pz-rw-h">' + t("Nicht berücksichtigt", "Not considered") + "</p><ul class=\"pz-rw-l\">" + NICHT_BERUECKSICHTIGT.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></details>";
  }
  function rwAktualisieren(v) {
    var box = root.querySelector(".pz-rw-box"); if (!box || !aktuell) return;
    var offen = box.querySelector("details") && box.querySelector("details").open;
    box.innerHTML = rechenwegHTML((v && v.a2) || aktuell, (v && v.k2) || aktuell.k, v); if (offen) box.querySelector("details").open = true;
  }
  function hinweisKasten() {
    return '<div class="pz-was"><b>' + t("Ersteinschätzung – keine Bewilligungsprüfung", "Initial assessment – not a permit review") + "</b><p>" +
      t("Das Werkzeug rechnet mit festen, offengelegten Regeln (keine KI-Schätzung): amtliche Daten live, Zonenwerte aus der BZO der Gemeinde, dazu klar markierte Annahmen. Es ersetzt weder die Prüfung durch die Architektin oder den Architekten noch eine Vorabklärung beim Bauamt.", "Fixed, disclosed rules (no AI estimate): official data live, zoning values from the municipal code and clearly marked assumptions. Not a substitute for an architect's review or a preliminary enquiry.") +
      '</p><p class="pz-legende-q">' + ["amt", "bzo", "calc", "ann"].map(marke).join(" ") + "</p></div>";
  }

  /* ---------- Darstellung ---------- */
  var QUELLE = { amt: [t("amtlich", "official"), t("Live aus amtlichen Daten (amtliche Vermessung / ÖREB-Kataster Kanton Zürich)", "Live official data")],
    bzo: [t("BZO-Tabelle", "BZO table"), t("Aus der Bau- und Zonenordnung der Gemeinde übertragen (Artikel und Stand siehe Quelle) – noch nicht unabhängig gegengeprüft", "Transcribed from the municipal building code – not yet independently verified")],
    ann: [t("Annahme", "assumption"), t("Vom Tool gesetzte Annahme – siehe «Rechenweg und Annahmen»", "Assumption set by the tool")],
    calc: [t("berechnet", "calculated"), t("Aus den obigen Werten berechnet – Formel siehe «Rechenweg und Annahmen»", "Calculated from the values above")] };
  function marke(src) { return src ? '<em class="pz-q pz-q-' + src + '" title="' + esc(QUELLE[src][1]) + '">' + esc(QUELLE[src][0]) + "</em>" : ""; }
  function zeile(l, v, q, inf, src) { var ik = iKnopf(inf), cut = ik.indexOf("<span"); if (src && v) v = v + " " + marke(src); return v == null || v === "" ? "" : '<div class="pz-kv"><span>' + esc(l) + (cut > 0 ? ik.slice(0, cut) : "") + "</span><b>" + v + "</b>" + (q ? "<small>" + q + "</small>" : "") + (cut > 0 ? ik.slice(cut) : "") + "</div>"; }
  // Gelände aus dem amtlichen Höhenmodell (swisstopo swissALTI3D, DTM 2 m) entlang der Parzellengrenze
  function gelaende(k) {
    if (!k.ring || typeof fetch !== "function") return Promise.resolve(null);
    var c = k.ring.filter(function (q, i) { return i % Math.ceil(k.ring.length / 60) === 0; }).concat([k.ring[0]]).map(function (p) { return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]; });
    return fetch("https://api3.geo.admin.ch/rest/services/profile.json?sr=2056&nb_points=80&geom=" + encodeURIComponent(JSON.stringify({ type: "LineString", coordinates: c })))
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (!d || !d.length) return null;
        var P = d.map(function (x) { return { h: x.alts.DTM2 != null ? x.alts.DTM2 : x.alts.COMB, x: x.easting, y: x.northing }; }).filter(function (q) { return q.h != null; });
        if (P.length < 4) return null;
        var n = P.length, mx = 0, my = 0, mh = 0; P.forEach(function (q) { mx += q.x / n; my += q.y / n; mh += q.h / n; });
        var sxx = 0, syy = 0, sxy = 0, sxh = 0, syh = 0; P.forEach(function (q) { var x = q.x - mx, y = q.y - my, h = q.h - mh; sxx += x * x; syy += y * y; sxy += x * y; sxh += x * h; syh += y * h; });
        var det = sxx * syy - sxy * sxy; if (Math.abs(det) < 1e-6) return null;   // Ausgleichsebene durch die Grenzpunkte = mittleres Gefälle
        var ga = (sxh * syy - syh * sxy) / det, gb = (syh * sxx - sxh * sxy) / det, hs = P.map(function (q) { return q.h; });
        return { min: Math.min.apply(null, hs), max: Math.max.apply(null, hs), dh: Math.max.apply(null, hs) - Math.min.apply(null, hs), gef: Math.hypot(ga, gb) * 100, fall: [-ga / (Math.hypot(ga, gb) || 1), -gb / (Math.hypot(ga, gb) || 1)] };
      }).catch(function () { return null; });
  }
  function render(a, k) {
    var z = a.zone, g = a.gem, re = a.re;
    var res = root.querySelector(".pz-res");
    var kopf = '<div class="pz-kopf"><div><span class="eyebrow">' + t("Parzelle", "Plot") + " " + esc(re.Number) + " · " + esc(re.MunicipalityName) + '</span><h3>' + esc(a.zoneTxt || t("Zone unbekannt", "Zone unknown")) + "</h3>" +
      '<p class="muted small">EGRID ' + esc(re.EGRID) + " · " + zahl(re.LandRegistryArea) + " m² " + marke("amt") + ' · <a href="' + a.pdf + '" target="_blank" rel="noopener">' + t("offizieller ÖREB-Auszug (PDF)", "official PLR extract (PDF)") + " ↗</a></p></div>" +
      "</div>";
    var werte = "";
    if (z && k.keinWohnen) { werte += '<p class="pz-hint warn">' + esc(z.hinweis || t("In dieser Zone sind keine Wohnungen vorgesehen.", "No housing in this zone.")) + "</p>"; } else if (z) {
      werte += zeile(t("Dichte", "Density"), esc(k.dichte), (z.artikel || g.artikel) ? esc(g.name + ", BZO " + (z.artikel || g.artikel)) : "", (z.az ? INFO.az : z.bmz ? INFO.bmz : INFO.uez), "bzo");
      werte += zeile(t("Geschosse", "Storeys"), z.vg ? z.vg + " VG" + (z.dg != null ? " + " + z.dg + " DG" : "") + (z.attika ? " / Attika" : "") : (t("frei im Rahmen der Höhen", "free within height limits")), "", INFO.geschosse, "bzo");
      werte += zeile(t("Fassadenhöhe", "Facade height"), z.fh ? zahl(z.fh, 1) + " m" + (z.fh_giebel ? " · " + t("giebelseitig", "gable") + " " + zahl(z.fh_giebel, 1) + " m" : "") : (z.gh ? t("Gebäudehöhe ", "Building height ") + zahl(z.gh, 1) + " m" : ""), "", INFO.fh, "bzo");
      werte += zeile(t("Gebäudelänge", "Building length"), z.laenge ? "max. " + z.laenge + " m" : "", "", INFO.laenge, "bzo");
      werte += zeile(t("Grenzabstand", "Boundary distance"), (z.ga_k ? (z.ga_g ? t("klein ", "small ") : t("Grundabstand ", "basic ")) + zahl(z.ga_k, 1) + " m" + (z.ga_max ? " (max. " + zahl(z.ga_max, 1) + " m)" : "") : "") + (z.ga_g ? " · " + t("gross ", "large ") + zahl(z.ga_g, 1) + " m" : ""), g.grosser_abstand ? esc(g.grosser_abstand) : "", INFO.abstand, "bzo");
      werte += zeile(t("Grünflächenziffer", "Green space ratio"), z.gfz_gruen ? "min. " + Math.round(z.gfz_gruen * 100) + " %" : "", "", INFO.gruen, "bzo");
      werte += '<div class="pz-sep"></div>';
      werte += zeile(t("Geschossfläche max.", "Max. floor area"), k.gf ? "ca. " + zahl(k.gf) + " m²" : "", k.bm ? t("Baumasse ", "Building volume ") + zahl(k.bm) + " m³ ÷ " + GH + " m" : "", INFO.gf, "calc");
      werte += zeile(t("+ Dach/Attika", "+ attic"), k.dgPlus ? "ca. " + zahl(k.dgPlus) + " m²" : "", k.dgPlus ? t("nicht anrechenbar (§ 255 Abs. 3 PBG) – zusätzlich zur Geschossfläche", "not chargeable (§ 255 para. 3 PBG) – on top of the floor area") : "", INFO.dgfrei, "calc");
      werte += (zeile(t("Baufeld", "Building envelope"), k.bfA ? "ca. " + zahl(k.bfA) + " m²" : t("nicht berechenbar", "not computable"), k.fuss && k.bfA ? (k.fuss <= k.bfA ? t("Fussabdruck ", "Footprint ") + zahl(k.fuss) + " m² " + t("passt", "fits") : t("Fussabdruck ", "Footprint ") + zahl(k.fuss) + " m² > " + t("Baufeld – Höhe/Länge begrenzt", "envelope – limited by height/length")) : "", INFO.baufeld, "calc")).replace('<div class="pz-kv">', '<div class="pz-kv" data-kv="bf">');
      werte += zeile(t("Wohnungen", "Apartments"), k.whg ? '<span class="pz-whg">ca. ' + k.whg + "</span>" : "", k.whg ? '<span class="pz-whg-q"></span>' + t("Ø ", "avg ") + zahl(k.schnitt) + " m² NWF · " + t("Ausbaustandard ", "standard ") + standard + " · HNF ≈ " + Math.round(EFF * 100) + " % GF" : "", INFO.whg, "ann");
      if (k.teilzonen) werte += '<p class="pz-hint warn">' + t("Die Parzelle liegt in mehreren Zonen: ", "The plot lies in several zones: ") + k.teilzonen.map(function (x) { return esc(x.code) + " " + zahl(x.anteil) + " m²" + (x.erfasst ? " → " + zahl(x.gf) + " m² GF" : t(" (nicht erfasst / keine Bauzone: 0)", " (not covered: 0)")); }).join(" · ") + t(". Geschossfläche anteilig gerechnet; Höhe, Geschosse und Abstände nach der Hauptzone ", ". Floor area weighted; height and distances per main zone ") + esc(a.zoneKey || "") + ".</p>";
      if (z.hinweis) werte += '<p class="pz-hint' + (z.wohnen === false ? " warn" : "") + '">' + esc(z.hinweis) + "</p>";
      if (k.baufeldModus) werte += '<p class="pz-hint">' + (k.baufeldAuto ? t("Die BZO setzt für diese Zone keine Dichteziffer (BZO-Text geprüft). ", "The code sets no density ratio for this zone. ") : "") + t("Ohne Dichteziffer rechnet das Tool die Kapazität aus Baufeld × zulässige Vollgeschosse – eine Obergrenze. Die tatsächlich bewilligbare Fläche hängt besonders in Kern- und Zentrumszonen stark von Gestaltung, Kernzonenplan und Ermessen der Baubehörde ab.", "Without a density ratio the tool uses envelope × storeys; in core zones the authority's discretion matters.") + "</p>";
      if (z.az_bonus && g.gewerbe_bonus) werte += '<p class="pz-hint">' + esc(g.gewerbe_bonus) + "</p>";
      if (g.areal && (re.LandRegistryArea >= 2500 || a.eintraege.some(function (e) { return /Arealüberbauung zulässig/i.test(e.legende); }))) werte += '<p class="pz-hint">' + t("Arealüberbauung: ", "Special development: ") + esc(g.areal) + iKnopf(INFO.areal) + "</p>";
      if (rsText(g, z.rev)) werte += '<p class="pz-hint warn">' + rsText(g, z.rev) + "</p>";
      if (z.rev) werte += '<p class="pz-hint warn">' + esc(t("Festgesetzte Revision eingerechnet (", "Pending revision applied (") + z.rev.name + t("): je Regel gilt der strengere Wert der geltenden BZO und der Revision (§§ 234 f. PBG). Massgebende Fassung je Wert siehe «Rechenweg».", "): per rule the stricter value of both versions (§§ 234 f. PBG). See «Calculation».") + (z.rev.tab.some(function (r) { return r[3] === "revision"; }) ? t(" Revision strenger bei: ", " Revision stricter for: ") + z.rev.tab.filter(function (r) { return r[3] === "revision"; }).map(function (r) { return REVFN[r[0]] || r[0]; }).join(", ") + "." : t(" Die Revision ist in keinem verglichenen Wert strenger.", " The revision is not stricter in any compared value.")) + (z.rev.nv.length ? " " + z.rev.nv[0] : "")) + "</p>";
      if (!z.ga_k && !z.ga_g && !k.keinWohnen && !/§ 270|kantonale[rn]? Mindestabstand/.test(z.hinweis || "")) werte += '<p class="pz-hint warn">' + t("Grenzabstand für diese Zone nicht erfasst: Das Baufeld ist mit dem kantonalen Mindestabstand von 3.5 m gerechnet (§ 270 Abs. 1 PBG). Die BZO verlangt meist mehr – Baufeld und Volumen sind daher eher zu gross. Abstand in der BZO prüfen.", "Boundary distance not recorded: envelope computed with the cantonal minimum of 3.5 m (§ 270 para. 1 PBG); the code usually requires more, so results tend to be too large.") + "</p>";
      var txE = a.eintraege.map(function (e) { return e.code + " " + e.legende + " " + e.thema; }).join(" | ");
      if (/Waldgrenze/i.test(txE) && !/Waldabstandslinie/i.test(txE)) werte += '<p class="pz-hint warn">' + t("Wald in der Nähe (ÖREB: Waldgrenze), aber keine Waldabstandslinie auf der Parzelle: In der Bauzone gilt die im Zonenplan festgesetzte Waldabstandslinie, in der Regel 30 m ab Waldgrenze (§ 262 Abs. 1, § 66 Abs. 2 PBG); ausserhalb der Bauzone 30 m. Lage der Linie im Zonenplan prüfen – das Tool rechnet ohne.", "Forest nearby but no forest distance line on the plot: in the building zone the line set in the zoning plan applies, usually 30 m (§§ 262, 66 PBG). Check the zoning plan.") + "</p>";
      werte += '<p class="pz-hint pz-gel" hidden></p>';
      werte += '<p class="muted small">' + t("Quelle: ", "Source: ") + '<a href="' + esc(g.quelle) + '" target="_blank" rel="noopener">BZO ' + esc(g.name) + "</a> · " + esc(g.stand) + "</p>";
    } else {
      werte = '<p class="pz-hint warn">' + (a.gem ? t("Diese Zone ist noch nicht in unserer Tabelle (nur Wohnzonen erfasst). ", "This zone is not yet in our table (residential zones only). ")
        : t("Diese Gemeinde ist noch nicht in unserer Tabelle. Erfasst: Uster, Gossau, Volketswil, Greifensee, Schwerzenbach, Fällanden, Mönchaltorf, Egg, Maur, Wetzikon, Grüningen, Pfäffikon.", "This municipality is not yet in our table.")) +
        t(" Der ÖREB-Auszug rechts gilt trotzdem.", " The PLR extract still applies.") + "</p>";
    }
    var amp = a.eintraege.map(function (e) {
      var d = e.docs.filter(function (x) { return x.u; }).slice(0, 2).map(function (x) { return '<a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t || "Dokument") + " ↗</a>"; }).join(" · ");
      return '<li class="a-' + e.farbe + '"><i aria-hidden="true"></i><div><b>' + esc(e.legende) + iKnopf(infoOereb(e)) + "</b><small>" + esc(e.thema) + (e.anteil && e.anteil < 100 ? " · " + e.anteil + " %" : "") + (e.laenge ? " · " + e.laenge + " m" : "") + "</small>" + (d ? "<small>" + d + "</small>" : "") + "</div></li>";
    }).join("");
    var form = (a.teileN > 1 ? t("Die Parzelle besteht aus ", "The plot consists of ") + a.teileN + t(" getrennten Teilen. Gerechnet wird nur der grösste Teil; die Ausnützung bezieht sich auf die ganze Parzellenfläche – mit dem Bauamt klären.", " separate parts. Only the largest part is computed; density refers to the whole plot – clarify with the building authority.") : "") +
      (a.loecher && a.loecher.length ? (a.teileN > 1 ? " " : "") + t("Die Parzelle umschliesst eine Aussparung (z. B. eine andere Parzelle oder ein Baurecht). Das Baufeld hält dazu den Grenzabstand ein; Bauten darin blendet die 3D-Ansicht ebenfalls aus.", "The plot encloses a cut-out (e.g. another plot). The envelope keeps the boundary distance to it.") : "");
    res.innerHTML = kopf + (form ? '<p class="pz-hint warn">' + form + "</p>" : "") + '<div class="pz-hint warn pz-areal" hidden></div>' + hinweisKasten() + '<div class="pz-grid"><div class="pz-werte"><h4>' + t("1 · Baurecht &amp; Kennwerte", "1 · Zoning &amp; key figures") + "</h4>" + werte + "</div>" +
      '<div class="pz-ampel"><h4>' + t("ÖREB-Kataster", "PLR cadastre") + " " + marke("amt") + "</h4><ul>" + amp + "</ul><p class=\"muted small\">" + a.nicht + t(" weitere Themen nicht betroffen.", " further topics not affected.") + "</p></div></div>" +
      '<div class="pz-rw-box"></div>';
    res.hidden = false;
    gelaende(k).then(function (gl) {
      a.gel = gl; var el = res.querySelector(".pz-gel"); if (!gl || !el || aktuell !== a) return;
      gl.gef = Math.round(gl.gef); var hang = gl.gef >= 10, leicht = !hang && gl.gef >= 5;
      el.classList.toggle("warn", hang); el.hidden = false;
      el.innerHTML = t("Gelände: ", "Terrain: ") + zahl(gl.min, 1) + "–" + zahl(gl.max, 1) + t(" m ü. M. entlang der Grenze, Höhenunterschied ", " m a.s.l. along the boundary, difference ") + zahl(gl.dh, 1) + " m (" + t("ca. ", "approx. ") + zahl(gl.gef, 0) + t(" % mittleres Gefälle", " % mean slope") + (gl.gef >= 5 ? t(" nach ", " towards ") + seiteName(gl.fall) : "") + ") " + marke("amt") + ". " +
        (hang ? t("Hanglage: Fassaden- und Gesamthöhe gelten ab massgebendem Terrain (§ 5 ABV), talseitig wird die Höhe früher erreicht. ", "Sloping site: heights are measured from the relevant terrain (§ 5 ABV). ") +
          (ivhb(g, z) ? t("Ein Hanggeschoss gilt als Untergeschoss, wenn der Boden darüber im Mittel höchstens 2.5 m und nirgends mehr als 3 m über die Fassadenlinie ragt (§ 275 Abs. 3 PBG). ", "A slope storey counts as basement if the floor above protrudes on average max. 2.5 m, nowhere more than 3 m (§ 275 para. 3 PBG). ")
            : t("Ein Untergeschoss ragt ganz oder teilweise in den gewachsenen Boden und zählt erst als Geschoss, wenn es mehrheitlich darüber liegt (§§ 275 Abs. 3, 276 Abs. 1 PBG, alte Fassung). ", "A basement counts as storey only if mostly above natural ground (old §§ 275, 276 PBG). ")) +
          t("Das Tool rechnet eben – Geschosszahl und Volumen mit Schnitt prüfen.", "The tool assumes flat ground – check with a section.")
          : leicht ? t("Leicht geneigt: talseitig die Fassadenhöhe ab massgebendem Terrain prüfen (§ 5 ABV); das Tool rechnet eben.", "Gently sloping: check facade height on the downhill side (§ 5 ABV); the tool assumes flat ground.")
          : t("Weitgehend eben; die Annahme ebenes Gelände im Tool ist vertretbar.", "Largely flat; the tool's flat-terrain assumption is reasonable."));
    });
    rwAktualisieren(null);
    aktuellR = null; letzteParzelle = null; letzte = null;
    zeichneParzelle(a, k);
    renderVolumen(a, k);
  }

  /* ---------- 3D (eingebettet, ganze Fläche rechts) ---------- */
  var aktuellHebel = [], V3 = null, C3 = null, ds = null, karteBereit = null, bodenH = 450, letzte = null, aktuellR = null, letzteParzelle = null, aktuellUmg = null, gwrHoehen = null, gwrAttr = null;
  function karte() {
    if (karteBereit) return karteBereit.then(null, function () { return new Promise(function () {}); });   // bei Fehler: Aufrufer warten still, kein unbehandelter Fehler
    var host = document.querySelector("[data-pz-karte]");
    karteBereit = new Promise(function (res, rej) {
      function los() {
        window.APB3D.open({ container: host, ohneProjekte: true, center: [47.338, 8.72], zoom: 13,
          onKlick: function (lat, lon) { waehle({ lat: lat, lon: lon, label: t("Punkt in der Karte", "Point on map") }); } });
        var n = 0;
        (function warte() { var v = window.APB3D._v(); if (v) { V3 = v; C3 = window.Cesium; ds = new C3.CustomDataSource("pz"); V3.dataSources.add(ds); kontextWache(v); res(); } else if (++n < 400) setTimeout(warte, 150); else fehler(); })();
      }
      function fehler() {   // 3D nicht verfügbar (kein WebGL, Netz): Rechnung läuft weiter, beim nächsten Versuch neu laden
        karteBereit = null; rej(new Error("3D"));
        if (host && !host.querySelector(".pz-3d-fehler")) host.insertAdjacentHTML("beforeend", '<p class="pz-hint warn pz-3d-fehler">' + t("Die 3D-Ansicht konnte nicht geladen werden (Verbindung oder WebGL). Die Berechnung ist davon nicht betroffen.", "The 3D view could not be loaded. The calculation is not affected.") + "</p>");
      }
      if (window.APB3D) return los();
      var s = document.createElement("script"); s.src = window.APB_3D || ROOT + "assets/js/map3d.js"; s.onload = los; s.onerror = fehler; document.head.appendChild(s);
    });
    var p = karteBereit; p.catch(function () {});
    return p.then(null, function () { return new Promise(function () {}); });
  }
  function kontextWache(v) {   // Handy: das Betriebssystem kann den WebGL-Kontext entziehen (App-Wechsel, Speicher) – dann neu laden, letzte Parzelle bleibt gespeichert
    v.canvas.addEventListener("webglcontextlost", function (e) {
      e.preventDefault();
      var host = document.querySelector("[data-pz-karte]");
      if (host && !host.querySelector(".pz-3d-neu")) host.insertAdjacentHTML("beforeend", '<div class="pz-hint warn pz-3d-fehler pz-3d-neu">' + t("Das Gerät hat die 3D-Ansicht zurückgesetzt (Speicher). ", "The device reset the 3D view (memory). ") + '<button type="button" class="btn">' + t("3D neu laden", "Reload 3D") + "</button></div>");
      var b = host && host.querySelector(".pz-3d-neu button"); if (b) b.addEventListener("click", function () { location.reload(); });
    }, false);
  }
  function llArr(r, h) { var o = []; r.forEach(function (p) { var w = wgs(p[0], p[1]); o.push(w[0], w[1]); if (h != null) o.push(h); }); return o; }
  function zeichneParzelle(a, k) {
    var mein = lauf;
    karte().then(function () {
      if (mein !== lauf) return;
      ds.entities.removeAll();
      var C = C3, weiss = C.Color.WHITE, orange = C.Color.fromCssColorString("#f15d30");
      if (!k.ring) return;
      var c = k.ring.reduce(function (s, p) { return [s[0] + p[0] / k.ring.length, s[1] + p[1] / k.ring.length]; }, [0, 0]), cw = wgs(c[0], c[1]);
      var g = llArr(k.ring); g.push(g[0], g[1]);
      ds.entities.add({ polyline: { positions: C.Cartesian3.fromDegreesArray(g), width: 3, material: weiss, clampToGround: true } })._pzArbeit = 1;
      letzteParzelle = true;
      if (aktuellR) {                                     // zulässiges Baufeld als Fläche (Rasterzeilen à 1 m)
        var R = aktuellR, schritt = 2;
        for (var j = 0; j < R.ny; j += schritt) {
          var i = 0;
          while (i < R.nx) {
            while (i < R.nx && !R.m[j * R.nx + i]) i++;
            var i0 = i; while (i < R.nx && R.m[j * R.nx + i]) i++;
            if (i > i0) {
              var x0 = R.x0 + i0 * R.h - R.h / 2, x1 = R.x0 + (i - 1) * R.h + R.h / 2, y0 = R.y0 + j * R.h - R.h / 2, y1 = y0 + schritt * R.h;
              ds.entities.add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])), material: orange.withAlpha(0.22), classificationType: C.ClassificationType.TERRAIN } })._pzArbeit = 1;
            }
          }
        }
        R.kanten.forEach(function (e) { if (e.strasse) ds.entities.add({ polyline: { positions: C.Cartesian3.fromDegreesArray(llArr([e.a, e.b])), width: 5, material: C.Color.fromCssColorString("#8fb7d6"), clampToGround: true } })._pzArbeit = 1; });
      } else if (k.bf) {
        var b = llArr(k.bf); b.push(b[0], b[1]);
        ds.entities.add({ polyline: { positions: C.Cartesian3.fromDegreesArray(b), width: 2, material: new C.PolylineDashMaterialProperty({ color: orange, dashLength: 10 }), clampToGround: true } });
      }
      a.eintraege.forEach(function (e) {
        if (!/Baulinie/i.test(e.code + e.legende) || !e.geo) return;
        e.geo.forEach(function (gg) { var l = gg.Line || gg.line; if (!l || !l.coordinates) return;
          ds.entities.add({ polyline: { positions: C.Cartesian3.fromDegreesArray(llArr(l.coordinates)), width: 2, material: new C.PolylineDashMaterialProperty({ color: C.Color.fromCssColorString("#e5484d") }), clampToGround: true } })._pzArbeit = 1; });
      });
      var bb = k.ring.map(function (p) { return wgs(p[0], p[1]); });   // alle Bauten der Parzelle ausblenden (Ersatzneubau; Bestand bei Aufstockung zeichnet das Tool selbst)
      window.APB3D.ausblenden(bb); if (window.APB_DEBUG) window.APB_DEBUG.cw = cw;
      window.APB3D.flyTo(cw[1], cw[0], Math.max(110, Math.min(320, Math.sqrt(a.re.LandRegistryArea) * 3.2)));
      var rp = k.ring.filter(function (q, i) { return i % Math.ceil(k.ring.length / 24) === 0; });
      Promise.all([window.APB3D.boden(cw[0], cw[1]), window.APB3D.boeden ? window.APB3D.boeden(rp.map(function (q) { return wgs(q[0], q[1]); })) : []]).then(function (hh) {
        if (mein !== lauf) return; var h = hh[0]; hangE = ebene(rp, hh[1], c); bodenH = h; if (letzte) zeigeVolumen(letzte.v, letzte.mix, letzte.opt); else if (letzteBestand) zeigeBestand(); });
    });
  }

  /* ---------- Umgebung: Strassen und Nachbarbauten (amtliche Vermessung, geodienste.ch) ---------- */
  function umgebung(ring) {
    var xs = ring.map(function (p) { return p[0]; }), ys = ring.map(function (p) { return p[1]; });
    var a = wgs(Math.min.apply(null, xs) - 40, Math.min.apply(null, ys) - 40), b = wgs(Math.max.apply(null, xs) + 40, Math.max.apply(null, ys) + 40);
    var u = "https://geodienste.ch/db/av_0/deu?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=ms:LCSF&SRSNAME=EPSG:2056&OUTPUTFORMAT=geojson&COUNT=800&BBOX=" + [a[1], a[0], b[1], b[0]].join(",") + ",EPSG:4326";
    return json(u).then(function (j) {
      var s = [], g = [];
      (j.features || []).forEach(function (f) {
        if (!f.geometry || f.geometry.type !== "Polygon") return;
        var art = f.properties.Art, r = f.geometry.coordinates[0];
        if (/Strasse|Trottoir|Verkehrsinsel/i.test(art)) s.push(r); else if (art === "Gebaeude") { r.egid = f.properties.GWR_EGID || ""; g.push(r); }
      });
      return { strassen: s, gebaeude: g };
    }).catch(function () { return { strassen: [], gebaeude: [] }; });
  }

  /* ---------- Geometrie-Hilfen ---------- */
  function distSeg(p, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
  function distRing(p, r) { var d = 1e9; for (var i = 0; i < r.length; i++) d = Math.min(d, distSeg(p, r[i], r[(i + 1) % r.length])); return d; }
  function ecken(p) {                       // Bauteil {c, L, T, ang} -> 4 Ecken; p0->p1 Längsseite, p0->p3 Tiefe
    var u = [Math.cos(p.ang), Math.sin(p.ang)], v = [-u[1], u[0]], hl = p.L / 2, ht = p.T / 2;
    return [[-hl, -ht], [hl, -ht], [hl, ht], [-hl, ht]].map(function (q) { return [p.c[0] + u[0] * q[0] + v[0] * q[1], p.c[1] + u[1] * q[0] + v[1] * q[1]]; });
  }
  function aussenNormale(a, b, c) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), n = [dy / L, -dx / L]; var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if ((m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] < 0) n = [-n[0], -n[1]]; return n; }

  /* ---------- Raster des zulässigen Baufelds ---------- */
  // Zelle zulässig: innerhalb der Parzelle, Grenzabstand je Kante (gross vor Süd), Vorzone zur Strasse, hinter Baulinien.
  var VORZONE = 6;
  function raster(a, k, umg, opt) {
    var z = a.zone || {}, ring = k.ring; if (!ring) return null;
    var loch = a.loecher || [], gaLoch = Math.max(3.5, z.ga_k || 3.5);   // Aussparung (andere Parzelle, Baurecht): Grenzabstand auch dorthin
    var c = ring.reduce(function (s, p) { return [s[0] + p[0] / ring.length, s[1] + p[1] / ring.length]; }, [0, 0]);
    var kanten = ring.map(function (p, i) {
      var q = ring[(i + 1) % ring.length], n = aussenNormale(p, q, c), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      var strasse = umg.strassen.some(function (s) { return innen(s, m[0] + n[0] * 1.5, m[1] + n[1] * 1.5) || distRing(m, s) < 1.2; });
      var gd = opt && opt.gDir, gross = !!z.ga_g && (gd ? n[0] * gd[0] + n[1] * gd[1] > Math.SQRT1_2 : feld(a, "grosser_abstand_seiten") === 2 ? n[1] < -0.2 : n[1] < -Math.SQRT1_2);   // Greifensee Art. 26: die beiden am meisten gegen Süden gerichteten Seiten
      var d = gross ? z.ga_g : (z.ga_k || 3.5);
      if (opt && opt.red) d = Math.max(3.5, d - opt.red);                     // BZO: Abstand kleiner je weggelassenes Vollgeschoss, kantonales Minimum 3.5 m (§ 270 PBG)
      var vz = z.vorzone != null ? z.vorzone : VORZONE;
      if (strasse) d = gross && gd && feld(a, "grosser_abstand_frei") === "strasse" ? vz : Math.max(d, vz);   // Kern-/Zentrumszonen: an Strassenflucht bzw. Baulinie
      return { a: p, b: q, n: n, d: d, gross: gross, strasse: strasse, len: Math.hypot(q[0] - p[0], q[1] - p[1]) };
    });
    // Baulinien: verbotene Seite = Seite der Strasse
    // dazu Waldabstandslinien (§ 262 PBG) und Gewässerabstandslinien (§ 67 PBG): Gebäude dürfen sie nicht überschreiten
    var linien = [], linienBau = [], sperr = [], sperrGeplant = 0;
    a.eintraege.forEach(function (e) {
      var tx = e.code + " " + e.legende + " " + e.thema;
      if (e.geo && /Baulinie|Waldabstandslinie|Gewässerabstandslinie|Gewaesserabstandslinie/i.test(tx) && !/Niveaulinie/i.test(tx))
        e.geo.forEach(function (gg) { var l = gg.Line || gg.line; if (l && l.coordinates) { linien.push(l.coordinates); linienBau.push(/Baulinie/i.test(tx) && !/Wald|Gewässer|Gewaesser/i.test(e.legende)); } });
      if (e.geo && /Gewässerraum|Gewaesserraum/i.test(tx) && !/Verzicht|kein/i.test(e.legende))   // Gewässerraum: nur standortgebundene Anlagen (Art. 41c GSchV)
        e.geo.forEach(function (gg) { var sf = gg.Surface || gg.surface; if (!sf || !sf.coordinates) return; (sf.type === "MultiPolygon" ? sf.coordinates.map(function (pl) { return pl[0]; }) : [sf.coordinates[0]]).forEach(function (rg) { sperr.push(rg); if (/ohne ?Vorwirkung|OhneVorwirkung/i.test(tx)) sperrGeplant++; }); });
    });
    function seite(l, p, nurVor) {          // Seite der Baulinie; mit nurVor nur im Bereich direkt vor/hinter der Linie (nicht über die Enden hinaus)
      var best = 1e9, sg = 0, inner = false;
      for (var i = 0; i + 1 < l.length; i++) {
        var a2 = l[i], b2 = l[i + 1], dx = b2[0] - a2[0], dy = b2[1] - a2[1], L2 = dx * dx + dy * dy || 1e-9, tt = ((p[0] - a2[0]) * dx + (p[1] - a2[1]) * dy) / L2, d = distSeg(p, a2, b2);
        if (d < best) { best = d; sg = dx * (p[1] - a2[1]) - dy * (p[0] - a2[0]) > 0 ? 1 : -1; inner = (i > 0 || tt >= 0) && (i + 2 < l.length || tt <= 1); }
      }
      return nurVor && !inner ? 0 : sg;
    }
    var verbot = linien.map(function (l) {
      // Verbotene Seite = kleinerer Teil der Parzelle (Streifen zwischen Baulinie und Strasse); nur im Bereich vor der Linie gezählt
      var plus = 0, minus = 0, xs2 = ring.map(function (q) { return q[0]; }), ys2 = ring.map(function (q) { return q[1]; });
      var x0 = Math.min.apply(null, xs2), x1 = Math.max.apply(null, xs2), y0 = Math.min.apply(null, ys2), y1 = Math.max.apply(null, ys2), st = Math.max(1, Math.sqrt((x1 - x0) * (y1 - y0)) / 60);
      for (var yy = y0; yy <= y1; yy += st) for (var xx = x0; xx <= x1; xx += st) { if (!innen(ring, xx, yy)) continue; var sg = seite(l, [xx, yy], true); if (sg > 0) plus++; else if (sg < 0) minus++; }
      if (!plus && !minus) return 0;
      return plus < minus ? 1 : -1;
    });
    // § 265 PBG: der Strassenabstand von 6 m gilt nur, wo Baulinien fehlen – sonst bestimmt die Baulinie
    kanten.forEach(function (e) {
      if (!e.strasse || !linien.length || !e.len) return;
      var u = [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len];
      var hat = linien.some(function (l, li) { return linienBau[li] && verbot[li] && [0.2, 0.5, 0.8].every(function (f) {
        var q = [e.a[0] + (e.b[0] - e.a[0]) * f, e.a[1] + (e.b[1] - e.a[1]) * f];
        for (var i = 0; i + 1 < l.length; i++) { var s2 = [l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]], L = Math.hypot(s2[0], s2[1]) || 1; if (Math.abs((s2[0] * u[0] + s2[1] * u[1]) / L) > 0.8 && distSeg(q, l[i], l[i + 1]) < 25) return true; }
        return false; }); });
      if (hat) { e.d0 = e.d; e.d = 0; e.baulinie = true; }
    });
    // § 274 PBG: Nachbargebäude näher als 3.5 m an der Grenze -> Abstand zu diesem Gebäude = eigener Grenzabstand + 3.5 m (Kleinbauten ≤ 50 m² ausgenommen, § 273)
    var nahe = (umg.gebaeude || []).filter(function (g) {
      var m = g.reduce(function (s2, q) { return [s2[0] + q[0] / g.length, s2[1] + q[1] / g.length]; }, [0, 0]);
      if (innen(ring, m[0], m[1]) || Math.abs(flaeche(g)) < 50) return false;
      return g.some(function (q) { return !innen(ring, q[0], q[1]) && distRing(q, ring) < 3.4; });
    }).map(function (g) { var e = kanten.reduce(function (b2, e2) { var d2 = Math.min.apply(null, g.map(function (q) { return distSeg(q, e2.a, e2.b); })); return d2 < b2[0] ? [d2, e2] : b2; }, [1e9, null]); return { ring: g, soll: (e[1] && !e[1].strasse ? e[1].d : (z.ga_k || 3.5)) + 3.5, abst: e[0] }; });
    var xs = ring.map(function (p) { return p[0]; }), ys = ring.map(function (p) { return p[1]; });
    var R = { x0: Math.min.apply(null, xs), y0: Math.min.apply(null, ys), h: 0.5 };
    R.nx = Math.ceil((Math.max.apply(null, xs) - R.x0) / R.h) + 1; R.ny = Math.ceil((Math.max.apply(null, ys) - R.y0) / R.h) + 1;
    var ohneLinien = false, anz = 0;
    // § 270 Abs. 2 PBG: kantonaler Mindestabstand 3.5 m; ab 12 m Höhe weiter hinten und rückwärtig + Mehrhöhe (max. 16.5 m), seitlich innerhalb 20 m ab Strasse nicht
    var hR = (k.hoehe || 0) - ((opt && opt.red && opt.red < 99) ? Math.round(opt.red / (feld(a, "abstand_red_vg") || feld(a, "abstand_red_3m") || 1)) * GH : 0);
    var hoch = !(opt && opt.red === 99) && hR > 12 ? Math.min(16.5, 3.5 + hR - 12) : 0, sKanten = kanten.filter(function (e) { return e.strasse; });
    kanten.forEach(function (e) { e.dK = !e.strasse && hoch > e.d ? hoch : 0; });
    R.hoch = hoch; R.hoehe270 = hR; R.vorn = function (p) { return sKanten.some(function (e) { return distSeg(p, e.a, e.b) < 20; }); };
    function fuellen() {
      R.m = new Uint8Array(R.nx * R.ny); anz = 0;
    for (var j = 0; j < R.ny; j++) for (var i = 0; i < R.nx; i++) {
      var p = [R.x0 + i * R.h, R.y0 + j * R.h];
      if (!innen(ring, p[0], p[1]) || loch.some(function (h) { return innen(h, p[0], p[1]) || distRing(p, h) < gaLoch; })) continue;
      var vorn = hoch && sKanten.some(function (e) { return distSeg(p, e.a, e.b) < 20; });
      var ok = kanten.every(function (e) { var dd = distSeg(p, e.a, e.b); return dd >= e.d - 0.01 && (!e.dK || vorn || dd >= e.dK - 0.01); });
      if (ok && !ohneLinien) ok = linien.every(function (l, li) { return !verbot[li] || seite(l, p, true) !== verbot[li]; });
      if (ok && sperr.length) ok = !sperr.some(function (rg) { return innen(rg, p[0], p[1]); });
      if (ok && nahe.length) ok = nahe.every(function (g) { return distRing(p, g.ring) >= g.soll - 0.01; });
      if (ok && a.bauRinge) ok = a.bauRinge.some(function (rg) { return innen(rg, p[0], p[1]); });   // nur im Teil der Parzelle mit Wohnbauzone
      if (ok) { R.m[j * R.nx + i] = 1; anz++; }
    }
    }
    fuellen();
    if (anz * R.h * R.h < 80 && linien.length) { ohneLinien = true; kanten.forEach(function (e) { if (e.baulinie) { e.d = e.d0; e.baulinie = false; } }); fuellen(); R.baulinienIgnoriert = true; }   // Baulinien nicht eindeutig zuordenbar
    R.flaeche = anz * R.h * R.h; R.gDir = opt && opt.gDir; R.kanten = kanten; R.c = c; R.nahe = nahe; R.sperr = sperr.length; R.sperrGeplant = sperrGeplant; R.nLinien = linien.length;
    R.frei = function (x, y) { var i = Math.round((x - R.x0) / R.h), j = Math.round((y - R.y0) / R.h); return i >= 0 && j >= 0 && i < R.nx && j < R.ny && R.m[j * R.nx + i] === 1; };
    R.passt = function (p) {                // Rechteck liegt vollständig im zulässigen Raster (Rand dicht, Inneres grob)
      var u = [Math.cos(p.ang), Math.sin(p.ang)], v = [-u[1], u[0]];
      for (var s = -p.L / 2; s <= p.L / 2 + 1e-6; s += Math.min(1, p.L / 2)) for (var t = -p.T / 2; t <= p.T / 2 + 1e-6; t += (Math.abs(s) >= p.L / 2 - 1e-6 ? 1 : p.T / 2)) {
        if (!R.frei(p.c[0] + u[0] * s + v[0] * t, p.c[1] + u[1] * s + v[1] * t)) return false;
      }
      return true;
    };
    // Mehrlängenzuschlag (ABV §§ 21 ff., BZO): Fassade länger als die zuschlagsfreie Länge -> grösserer Abstand vor dieser Fassade, rechtwinklig gemessen
    if (z.mlz && z.mlz[0]) {
      var imRaster = R.passt;
      R.zuschlag = function (F, gross) { var m = (gross && z.mlz_g) || z.mlz, x = Math.max(0, (F - (m[1] || 12)) * m[0]); return z.mlz_max ? Math.min(x, z.mlz_max) : x; };
      R.passt = function (p) {
        if (!imRaster(p)) return false;
        var u = [Math.cos(p.ang), Math.sin(p.ang)], w = [-u[1], u[0]];
        return [[w, u, p.L, p.T / 2], [[-w[0], -w[1]], u, p.L, p.T / 2], [u, w, p.T, p.L / 2], [[-u[0], -u[1]], w, p.T, p.L / 2]].every(function (f) {
          var n = f[0], tg = f[1], F = f[2], off = f[3];
          return kanten.every(function (e) {
            if (e.strasse || e.n[0] * n[0] + e.n[1] * n[1] < 0.7) return true;
            var gross = e.gross, x = R.zuschlag(F, gross); if (!x) return true;
            var soll = z.ga_max ? Math.min(e.d + x, Math.max(z.ga_max, e.d)) : e.d + x;
            for (var s2 = -F / 2; s2 <= F / 2 + 1e-6; s2 += Math.max(1, F / 8)) {
              var q = [p.c[0] + n[0] * off + tg[0] * s2, p.c[1] + n[1] * off + tg[1] * s2];
              if (distSeg(q, e.a, e.b) < soll - 0.05) return false;
            }
            return true;
          });
        });
      };
    }
    var sz = Math.max(3, Math.ceil(Math.sqrt(anz / 450)));      // höchstens ca. 450 Stützpunkte
    var zc = null;
    R.zellen = function () { if (zc) return zc; zc = []; for (var j2 = 0; j2 < R.ny; j2 += sz) for (var i2 = 0; i2 < R.nx; i2 += sz) if (R.m[j2 * R.nx + i2]) zc.push([R.x0 + i2 * R.h, R.y0 + j2 * R.h]); return zc; };
    return R;
  }

  /* ---------- Bestand: Ersatzneubau oder Aufstockung ---------- */
  function obb(r) {                         // kleinstes umschliessendes Rechteck {c, L, T, ang}
    var best = null;
    for (var i = 0; i < r.length; i++) {
      var a = r[i], b = r[(i + 1) % r.length], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), u = [Math.cos(ang), Math.sin(ang)], v = [-u[1], u[0]];
      var su = r.map(function (q) { return q[0] * u[0] + q[1] * u[1]; }), sv = r.map(function (q) { return q[0] * v[0] + q[1] * v[1]; });
      var u0 = Math.min.apply(null, su), u1 = Math.max.apply(null, su), v0 = Math.min.apply(null, sv), v1 = Math.max.apply(null, sv), A = (u1 - u0) * (v1 - v0);
      if (!best || A < best.A) { var cu = (u0 + u1) / 2, cv = (v0 + v1) / 2; best = { A: A, c: [u[0] * cu + v[0] * cv, u[1] * cu + v[1] * cv], L: u1 - u0, T: v1 - v0, ang: ang }; }
    }
    if (best && best.T > best.L) { var tmp = best.L; best.L = best.T; best.T = tmp; best.ang += Math.PI / 2; }
    return best;
  }
  var GKLAS = { 1110: t("Einfamilienhaus", "single-family house"), 1121: t("Zweifamilienhaus", "two-family house"), 1122: t("Mehrfamilienhaus", "apartment building"), 1130: t("Wohngebäude für Gemeinschaften", "communal residence"), 1211: t("Hotel", "hotel"), 1220: t("Bürogebäude", "office building"), 1230: t("Gross- und Einzelhandel", "retail"), 1251: t("Industriegebäude", "industrial building"), 1252: t("Lager", "warehouse"), 1242: t("Garage", "garage"), 1263: t("Schulgebäude", "school"), 1264: t("Spital", "hospital"), 1272: t("Kirche", "church") };
  function bestandListe(k, umg) {
    return (umg.gebaeude || []).map(function (r) {
      var m = r.reduce(function (s2, q) { return [s2[0] + q[0] / r.length, s2[1] + q[1] / r.length]; }, [0, 0]);
      if (!innen(k.ring, m[0], m[1])) return null;
      var at = (gwrAttr || {})[r.egid] || {}, fl = Math.abs(flaeche(r));
      if (fl < 25) return null;                // Kleinbauten (Garagen, Schöpfe) nicht als Bestand
      return { ring: r, egid: r.egid, flaeche: fl, geschosse: at.gastw || null, jahr: at.gbauj || null, klasse: at.gklas, wohnungen: at.ganzwhg || null, gf: at.gastw ? fl * at.gastw : null };
    }).filter(Boolean).sort(function (x, y) { return y.flaeche - x.flaeche; });
  }
  function aufstockungPruefen(a, k, R, b) {
    var z = a.zone || {}, h = b[0], nE = h.geschosse || 2, fp = h.flaeche, gfE = b.reduce(function (s2, x) { return s2 + (x.gf || x.flaeche * 2); }, 0);
    var vgZ = z.vg || nHoehe(z, k.hoehe || 9), grenzen = [], add = 99;
    var aV = vgZ - nE; if (aV < add) { add = aV; grenzen.push([aV, t("zulässige Vollgeschosse (", "permitted storeys (") + vgZ + t(") sind heute ", ") are today ") + (aV <= 0 ? t("bereits erreicht", "already reached") : t("zu ", "used to ") + nE + t(" ausgeschöpft", ""))]); }
    if (k.hoehe) { var aH = Math.floor((k.hoehe - nE * GH) / GH + 1e-6); if (aH < add) add = aH; if (aH <= 0) grenzen.push([aH, t("die Fassadenhöhe (max. ", "the facade height (max. ") + zahl(k.hoehe, 1) + t(" m) ist erreicht", " m) is reached")]); }
    if (!k.baufeldModus && k.gf) { var aG = Math.floor((k.gf - gfE) / fp + 1e-6); if (aG < add) add = aG; if (aG <= 0) grenzen.push([aG, t("die Ausnützung ist mit heute ca. ", "the density is used up with approx. ") + zahl(gfE) + t(" m² von ", " m² of ") + zahl(k.gf) + t(" m² ausgeschöpft", " m²")]); }
    add = Math.max(0, add);
    var box = obb(h.ring), abstandOk = R ? R.passt(box) : true, sk = Math.sqrt(Math.min(1, fp / (box.L * box.T))), teil = { c: box.c, ang: box.ang, L: box.L * sk, T: box.T * sk, A: fp };
    var steil = z.dachform === "sattel", dgA = dachAnteil(z, steil ? "sattel" : "attika", a.gem), frei = dgFrei(z, k);
    function anrD() { return Math.max(0, fp * dgA - frei); }
    var nurDach = !add && dgA && nE <= vgZ && (!k.gf || k.baufeldModus || k.gf - gfE >= anrD(nE));
    if (!add && dgA && nE > vgZ) grenzen.push([0, t("der Bestand hat bereits mehr Geschosse (", "the building already has more storeys (") + nE + t(", inkl. Dach-/Untergeschosse) als zulässig", ") than permitted")]);
    var res = { moeglich: add > 0 || nurDach, add: add, nurDach: nurDach, grenzen: grenzen.filter(function (g) { return g[0] <= 0; }).map(function (g) { return g[1]; }), gfE: gfE, abstandOk: abstandOk, h: h };
    if (res.moeglich) {
      var v = { typ: "aufstockung", name: nurDach ? (steil ? t("Dachgeschoss ausbauen (Steildach)", "Attic conversion (pitched roof)") : t("Dachaufbau (Attika)", "Roof extension (attic)")) : t("Aufstockung +", "Extension +") + add + t(" Geschoss" + (add > 1 ? "e" : ""), " storey" + (add > 1 ? "s" : "")),
        teile: [teil], bestandN: nE, n: nE + add, dach: steil ? "sattel" : (dgA ? "attika" : "flach"), fest: true, score: null };
      v.fuss = fp; v.dg = dgA && (!k.gf || k.baufeldModus || k.gf - gfE - add * fp >= anrD(nE + add)) ? dgA : 0;
      v.gf = gfE + v.fuss * (add + v.dg); v.neuGF = v.fuss * (add + v.dg); v.aus = k.gf && !k.baufeldModus ? Math.min(1.2, v.gf / k.gf) : 1;
      res.v = v;
    }
    return res;
  }
  function bestV(vs) { return vs && (vs.filter(function (v) { return v.max; })[0] || vs[0]); }
  function bestandHTML(a, k, b, vs) {
    if (!b.length) return "";
    var gfE = b.reduce(function (s2, x) { return s2 + (x.gf || 0); }, 0), whgE = b.reduce(function (s2, x) { return s2 + (x.wohnungen || 0); }, 0), best = bestV(vs);
    var zeilen = b.slice(0, 4).map(function (x) {
      return "<li><b>" + esc(GKLAS[x.klasse] || t("Gebäude", "Building")) + "</b> · " + zahl(x.flaeche) + " m² " + t("Grundfläche", "footprint") + (x.geschosse ? " · " + x.geschosse + " " + (x.geschosse === 1 ? t("Geschoss", "storey") : t("Geschosse", "storeys")) : "") + (x.jahr ? " · " + t("Baujahr ", "built ") + x.jahr : "") + (x.wohnungen ? " · " + x.wohnungen + " " + (x.wohnungen === 1 ? t("Wohnung", "apartment") : t("Wohnungen", "apartments")) : "") + "</li>";
    }).join("");
    var vergleich = best && gfE ? '<p class="pz-best-vgl">' + t("Heute ca. ", "Today approx. ") + "<b>" + zahl(gfE) + " m²</b>" + (whgE ? " · " + whgE + " " + t("Whg.", "units") : "") + " → " + t("Ersatzneubau bis ca. ", "replacement up to approx. ") + "<b>" + zahl(best.gf) + " m²</b> (× " + (best.gf / gfE).toFixed(1).replace(".0", "") + ")</p>" + (best.gf < gfE * 0.95 ? '<p class="pz-hint warn small">' + t("Der Bestand ist grösser, als die Zone heute zulässt (Fläche aus dem Gebäuderegister, inkl. Dach-/Untergeschosse). Er geniesst Bestandesgarantie (§ 357 PBG). Ein Ersatzneubau nach Regelbauweise wäre kleiner – lohnend allenfalls mit Arealüberbauung oder Gestaltungsplan, oder als Umbau/Sanierung.", "The existing building exceeds today's zoning; it enjoys protection of existing rights. A replacement would be smaller.") + "</p>" : "") : (gfE ? '<p class="pz-best-vgl">' + t("Heute ca. ", "Today approx. ") + "<b>" + zahl(gfE) + " m²</b>" + (k.gf ? " · " + t("zulässig ca. ", "permitted approx. ") + "<b>" + zahl(k.gf) + " m²</b>" : "") + "</p>" : "");
    var schutz = (a.zone || {}).dachform === "sattel" || /^(K|D|Z)\d/.test(a.zoneKey || "") ? '<p class="pz-hint warn small">' + t("Kern-/Dorfzone: Abbruch, Aufstockung und Umbau unterliegen strengen Gestaltungsvorschriften (Kernzonenplan, Dachform, Fenster). Schutzwürdige Bauten (Inventar) dürfen oft nicht abgebrochen werden – vorab mit der Gemeinde klären.", "Core/village zone: strict design rules; protected buildings may not be demolished.") + "</p>" : "";
    return '<div class="pz-bestand"><h5>' + t("Bestand auf der Parzelle", "Existing buildings") + " " + marke("amt") + "</h5><ul>" + zeilen + "</ul>" + vergleich + schutz +
      '<div class="pz-modus" role="group" aria-label="' + t("Vorgehen", "Approach") + '"><button type="button" data-m="ersatz" aria-pressed="true">' + t("Ersatzneubau", "Replacement") + '</button><button type="button" data-m="auf" aria-pressed="false">' + t("Aufstockung prüfen", "Check extension") + '</button></div><div class="pz-auf"></div></div>';
  }
  function aufstockungAnzeigen(a, k, R, b, box, ersatzZeigen) {
    var r = aufstockungPruefen(a, k, R, b); if (r.v) r.v.abstandOk = r.abstandOk; r.ersatzGF = (aufstockungAnzeigen.vs || [])[0] ? bestV(aufstockungAnzeigen.vs).gf : 0; var ziel = box.querySelector(".pz-auf"), liste = box.querySelector(".pz-var"), why = box.querySelector(".pz-why"), go = box.querySelector(".pz-go");
    if (!r.moeglich) {
      ziel.innerHTML = '<div class="pz-hint warn"><b>' + t("Aufstockung nicht möglich", "Extension not possible") + "</b><br>" + esc(r.grenzen.join("; ") || t("die Zonenvorschriften lassen kein weiteres Geschoss zu", "zoning allows no further storey")) + ".<br>" +
        (liste ? (r.ersatzGF && r.ersatzGF < r.gfE * 0.95 ? t("Der Bestand nutzt mehr Fläche, als heute zulässig wäre (Bestandesgarantie § 357 PBG). Ein Ersatzneubau wäre mit ca. ", "The existing building uses more than permitted today. A replacement would be smaller with approx. ") + zahl(r.ersatzGF) + t(" m² kleiner – sinnvoll sind eher Umbau und Sanierung im Bestand.", " m².") : t("Sie können aber einen Ersatzneubau umsetzen – die Varianten zeigen bis zu ca. ", "A replacement building is possible – up to approx. ") + zahl(r.ersatzGF || k.gf || 0) + t(" m² Geschossfläche.", " m² floor area.")) : t("Auch ein Ersatzneubau ist auf dieser Parzelle nur eingeschränkt möglich.", "Replacement is limited on this plot.")) +
        "</div>" + (liste ? '<button type="button" class="btn ghost pz-zu-ersatz">' + t("Zum Ersatzneubau", "Show replacement") + "</button>" : "") + (liste && r.ersatzGF && r.ersatzGF < r.gfE * 0.95 ? keineLoesungHTML() : "");
      keineLoesungVerbinden(ziel);
      if (liste) ziel.querySelector(".pz-zu-ersatz").addEventListener("click", ersatzZeigen);
      return;
    }
    var v = r.v;
    ziel.innerHTML = '<div class="pz-hint"><b>' + esc(v.name) + t(" möglich", " possible") + "</b><br>" + t("Bestand ", "Existing ") + v.bestandN + (v.bestandN === 1 ? t(" Geschoss", " storey") : t(" Geschosse", " storeys")) + t(" (grau)", " (grey)") + (v.n > v.bestandN ? " + " + (v.n - v.bestandN) + t(" neue", " new") : "") + (v.dg ? (v.dach === "sattel" ? " + DG" : " + Attika") : "") + " · " + t("neue Geschossfläche ca. ", "new floor area approx. ") + zahl(v.neuGF) + " m² · " + t("total ca. ", "total approx. ") + zahl(v.gf) + " m²" +
      (r.abstandOk ? "" : '<br><span class="pz-warnung">' + t("Der Bestand liegt teilweise im Grenzabstand: Aufstockung nur mit Ausnahmebewilligung bzw. im Rahmen der Bestandesgarantie (§ 357 PBG).", "The building partly lies within the boundary distance: extension only with an exception (§ 357 PBG).") + "</span>") +
      '<br><small>' + t("Annahmen: Statik und Erschliessung erlauben die Aufstockung; Grundfläche und Geschosszahl gemäss Gebäuderegister, im Modell vereinfacht als Rechteck.", "Assumptions: structure allows extension; footprint and storeys from the federal register, shown as a simplified rectangle.") + "</small></div>" +
      '<button type="button" class="btn pz-auf-go">' + t("Weiter → Wohnungsmix der neuen Geschosse", "Next → unit mix of new storeys") + '<span class="arr"></span></button>';
    if (liste) liste.hidden = true; if (why) why.hidden = true; if (go) go.hidden = true;
    rwAktualisieren(v); zeigeVolumen(v, null);
    ziel.querySelector(".pz-auf-go").addEventListener("click", function () { renderMix(v); });
  }

  /* ---------- Volumen-Generator ---------- */
  // Regeln (content/potenzial/SETZUNG-UND-STANDARDS.md): im zulässigen Baufeld, Vorzone/Zugang von der Strasse,
  // Volumen nach Norden, Längsfassade nach Süden, besonnter Aussenraum, nicht an den Rand gedrückt, kompakt.
  var TIEFE = 13, PUNKT = 17;
  function abstandTeile(p, q) { var a = ecken(p), b = ecken(q), d = 1e9; a.forEach(function (x) { d = Math.min(d, distRing(x, b)); }); b.forEach(function (x) { d = Math.min(d, distRing(x, a)); }); var ov = a.some(function (x) { return innen(b, x[0], x[1]); }) || b.some(function (x) { return innen(a, x[0], x[1]); }); return ov ? -1 : d; }
  // Welche Regel begrenzt die Variante? (für die Anzeige je Variante)
  function limitierung(v, z, k, nMax) {
    var L = [], dichte = z.bmz ? t("Baumassenziffer", "volume ratio") : z.az ? t("Ausnützungsziffer", "floor area ratio") : "";
    if (dichte && v.aus >= 0.97) return [dichte];
    if (v.n >= nMax) L.push(v.nCap && v.nCap === nMax ? t("Geschosse (Variante mit kleinerem Abstand)", "storeys (reduced-distance variant)") : z.vg && nMax === z.vg ? t("Vollgeschosse", "full storeys") : t("Fassadenhöhe", "facade height"));
    var lang = z.laenge && v.teile.some(function (p) { return Math.max(p.L, p.T) >= z.laenge - 0.5; });
    L.push(lang ? t("Gebäudelänge", "building length") : t("Baufeld (Abstände, Baulinien)", "envelope (distances, building lines)"));
    if (dichte && v.n < nMax) L.push(dichte);
    return L;
  }
  function bewerten(v, a, k, R) {
    var z = a.zone || {}, nMax = Math.max(1, Math.min(z.vg || 99, v.nCap || 99, nHoehe(z, k.hoehe || GH * 3)));
    function fl() { return v.teile.reduce(function (s, p) { return s + p.L * p.T; }, 0); }
    var dgA = dachAnteil(z, v.dach, a.gem), frei = dgFrei(z, k);
    v.fuss = fl();
    if (!v.fest) {
      // Grundfläche so bemessen, dass alle zulässigen Vollgeschosse gebaut werden (Dach/Attika darüber anrechnungsfrei, § 255 Abs. 3 PBG)
      var ziel = k.gf / (nMax + (frei ? 0 : dgA));
      if (v.fuss > ziel * 1.02 && /^(zeile|punkt|villa)$/.test(v.typ)) {
        var f = ziel / v.fuss;
        v.teile = v.teile.map(function (p) {
          var q = { c: p.c, L: p.L, T: p.T, ang: p.ang };
          if (p.L > p.T * 1.15) q.L = Math.max(Math.max(p.T, 10), Math.round(p.L * f * 2) / 2);
          else { var sq = Math.sqrt(f); q.L = Math.max(10, Math.round(p.L * sq * 2) / 2); q.T = Math.max(10, Math.round(p.T * sq * 2) / 2); }
          return q;
        });
        v.fuss = fl();
      }
      v.n = Math.max(1, Math.min(nMax, Math.floor(k.gf / v.fuss - (frei ? 0 : dgA) + 1e-9)));
    }
    v.nMax = nMax;
    var anrDG = Math.max(0, v.fuss * dgA - frei);       // § 255 Abs. 3 PBG: Schwelle aus der zulässigen (nicht der gebauten) Vollgeschosszahl
    v.dg = dgA && (v.fest || v.n * v.fuss + anrDG <= k.gf * 1.0001) ? dgA : 0;
    v.gf = v.fuss * (v.n + v.dg); v.agf = v.fuss * v.n + (v.dg ? anrDG : 0); v.dgFrei = v.dg ? v.fuss * v.dg - anrDG : 0;
    v.aus = Math.min(1.2, v.agf / k.gf);
    v.limit = limitierung(v, z, k, nMax);
    var alle = []; v.teile.forEach(function (p) { ecken(p).forEach(function (q) { alle.push(q); }); });
    var cy = alle.reduce(function (s, q) { return s + q[1]; }, 0) / alle.length;
    var bfy = R.zellen().map(function (q) { return q[1]; }), y0 = Math.min.apply(null, bfy), y1 = Math.max.apply(null, bfy);
    v.nord = y1 > y0 ? Math.max(0, Math.min(1, (cy - y0) / (y1 - y0))) : 0.5;
    v.ow = v.teile.reduce(function (s, p) { return s + (p.L > p.T * 1.2 ? Math.pow(Math.cos(p.ang), 2) : 0.8); }, 0) / v.teile.length;
    // Strassenbezug: Fassade parallel zur Strasse, Abstand 6–15 m
    var sk = R.kanten.filter(function (e) { return e.strasse; });
    if (sk.length) {
      var best = 0;
      v.teile.forEach(function (p) {
        sk.forEach(function (e) {
          var ea = Math.atan2(e.b[1] - e.a[1], e.b[0] - e.a[0]), par = Math.abs(Math.cos(p.ang - ea)), parT = Math.abs(Math.sin(p.ang - ea));
          var d = Math.min.apply(null, ecken(p).map(function (q) { return distSeg(q, e.a, e.b); }));
          var ds = d < 5.5 ? 0.3 : d <= 15 ? 1 : Math.max(0, 1 - (d - 15) / 20);
          best = Math.max(best, Math.max(par, parT * 0.8) * ds);
        });
      });
      v.strasse = best;
    } else v.strasse = 0.6;
    // nicht an den Rand: Reserve über den Mindestabstand hinaus (ausser zur Strasse)
    var reserve = 1e9;
    v.teile.forEach(function (p) { ecken(p).forEach(function (q) { R.kanten.forEach(function (e) { if (!e.strasse) reserve = Math.min(reserve, distSeg(q, e.a, e.b) - e.d); }); }); });
    v.rand = Math.max(0, Math.min(1, reserve / 4));
    // besonnter Aussenraum: freie Rasterfläche südlich der Bauten
    var miny = Math.min.apply(null, alle.map(function (q) { return q[1]; })), sued = R.zellen().filter(function (q) { return q[1] < miny - 2; }).length, tot = R.zellen().length || 1;
    v.sued = Math.min(1, sued / tot * 1.6);
    var umf = v.teile.reduce(function (s, p) { return s + 2 * (p.L + p.T); }, 0);
    v.kompakt = Math.min(1, v.fuss * 4 / (umf * TIEFE));
    v.ok = v.teile.every(R.passt);
    v.score = Math.round(100 * (0.25 * Math.min(1, v.aus) + 0.12 * v.nord + 0.13 * v.ow + 0.16 * v.strasse + 0.14 * v.rand + 0.12 * v.sued + 0.08 * v.kompakt));
    if (!v.ok) v.score = Math.min(v.score, 20);
    return v;
  }
  function generieren(a, k, R, opt) {
    var z = a.zone || {}; if (!R || !k.gf || R.flaeche < 80) return [];
    var Lmax = z.laenge || 40, gaB = Math.max(3.5, (z.ga_k || 3.5) - ((opt && opt.red) || 0));
    // Gebäudeabstand auf der eigenen Parzelle = Summe der Grenzabstände beider Bauten inkl. Mehrlängenzuschlag (§ 271 PBG)
    var red0 = (opt && opt.red && opt.red < 99) ? opt.red : 0, gs2 = feld(a, "grosser_abstand_seiten") === 2;
    function gaSeite(x, w) {
      var gross = !!z.ga_g && (R.gDir ? w[0] * R.gDir[0] + w[1] * R.gDir[1] > Math.SQRT1_2 : gs2 ? w[1] < -0.2 : w[1] < -Math.SQRT1_2);
      var u = [Math.cos(x.ang || 0), Math.sin(x.ang || 0)], F = Math.abs(w[0] * u[0] + w[1] * u[1]) > Math.SQRT1_2 ? x.T : x.L;   // Länge der zugewandten Fassade
      var g = (gross ? Math.max(3.5, z.ga_g - red0) : gaB) + (R.zuschlag ? R.zuschlag(F, gross) : 0);
      if (z.ga_max) g = Math.min(g, Math.max(z.ga_max, gaB));
      return R.hoch && R.vorn && !R.vorn(x.c) ? Math.max(g, R.hoch) : g;
    }
    function gapZw(p, q, u) { if (!u) { var dx = q.c[0] - p.c[0], dy = q.c[1] - p.c[1], l = Math.hypot(dx, dy) || 1; u = [dx / l, dy / l]; } return gaSeite(p, u) + gaSeite(q, [-u[0], -u[1]]); }
    var dach = z.dachform === "sattel" || /Giebeldächer|nur Giebel/i.test((a.gem || {}).dach || "") ? "sattel" : (z.attika || z.dg ? "attika" : "flach");
    var zellen = R.zellen(), kand = [], punktOk = !z.tiefe_max || z.tiefe_max >= PUNKT;
    function maxLaenge(c, T, ang, Lmin, Lcap) { for (var L = Lcap; L >= Lmin; L -= 2) { var p = { c: c, L: L, T: T, ang: ang }; if (R.passt(p)) return p; } return null; }
    var villa = [];
    if (k.gf < 1400) {
      var nV = Math.max(1, Math.min(z.vg || 99, (opt && opt.nCap) || 99, nHoehe(z, k.hoehe || GH * 3))), dgV = dgFrei(z, k) ? 0 : dachAnteil(z, dach, a.gem);
      var zielF = Math.min(PUNKT * PUNKT, k.gf / (nV + dgV));
      for (var f = 1; f >= 0.55; f -= 0.075) {                 // vom Ziel-Fussabdruck schrittweise kleiner
        var T0 = Math.max(9, Math.min(13, Math.sqrt(zielF * f / 1.25))), L0 = Math.max(T0, Math.min(T0 * 1.6, zielF * f / T0));
        if (L0 * T0 >= 80) villa.push([Math.round(L0 * 2) / 2, Math.round(T0 * 2) / 2]);
      }
    }
    // Drehwinkel: 15°-Raster und die Richtungen der langen Parzellenkanten (schräge Parzellen)
    var alleR = [], winkel = []; for (var dg0 = -60; dg0 <= 90; dg0 += 15) winkel.push(dg0);
    k.ring.forEach(function (p, i) { var q = k.ring[(i + 1) % k.ring.length]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 10) return; var w0 = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; [w0, w0 + 90].forEach(function (w1) { w1 = ((w1 + 90) % 180 + 180) % 180 - 90; if (winkel.every(function (x) { return Math.abs(x - w1) > 4; })) winkel.push(Math.round(w1)); }); });
    winkel.forEach(function (deg) {
      var ang = deg * Math.PI / 180, riegel = [], TIEFE = 13;
      // Gebäudetiefe 13 m; passt nichts, schmaler bis 10 m (Wohnen zweiseitig belichtet 10–14 m)
      [13, 11.5, 10].some(function (T0) { TIEFE = T0; zellen.forEach(function (c) { var p = maxLaenge(c, T0, ang, 14, Lmax); if (p) riegel.push(p); }); return riegel.length; });
      riegel.sort(function (x, y) { return y.L - x.L || y.c[1] - x.c[1]; });
      if (riegel[0]) alleR.push(riegel[0]);
      riegel.slice(0, 6).forEach(function (r) {
        kand.push({ typ: "zeile", teile: [r] });
        // Mehrere parallele Zeilen (grosse Parzellen): gleiche Richtung, Abstand nach § 271 PBG
        var zr = [r], vq = [-Math.sin(ang), Math.cos(ang)];
        [-1, 1].forEach(function (sg) {
          for (var nr = 1; nr <= 7 && zr.length < 8; nr++) {
            var off = nr * (r.T + gapZw(r, r, vq)), c2 = [r.c[0] + vq[0] * off * sg, r.c[1] + vq[1] * off * sg], best2 = null;
            for (var sh = 0; sh <= r.L / 2 && !best2; sh += 2) [sh, -sh].forEach(function (d2) { if (best2) return; var q2 = maxLaenge([c2[0] + Math.cos(ang) * d2, c2[1] + Math.sin(ang) * d2], r.T, ang, 14, Lmax); if (q2 && zr.every(function (x) { return abstandTeile(x, q2) >= gapZw(x, q2) - 0.01; })) best2 = q2; });
            if (!best2) break; zr.push(best2);
          }
        });
        if (zr.length > 1) kand.push({ typ: "zeilen", teile: zr });
        var u = [Math.cos(ang), Math.sin(ang)], v = [-u[1], u[0]];
        // Winkel und Hof: Flügel an den Enden, Richtung Süden
        var sv = v[1] < 0 ? 1 : -1;            // v so, dass Flügel nach Süden zeigen
        [-1, 1].forEach(function (ende) {
          for (var W = Math.min(Lmax, 30); W >= 10; W -= 2) {
            var c = [r.c[0] + u[0] * ende * (r.L / 2 - TIEFE / 2) - v[0] * sv * (TIEFE / 2 + W / 2), r.c[1] + u[1] * ende * (r.L / 2 - TIEFE / 2) - v[1] * sv * (TIEFE / 2 + W / 2)];
            var f = { c: c, L: W, T: TIEFE, ang: ang + Math.PI / 2 };
            if (R.passt(f)) { kand.push({ typ: "winkel", teile: [r, f] }); break; }
          }
        });
        if (r.L >= 32) for (var W2 = Math.min(Lmax, 28); W2 >= 10; W2 -= 2) {
          var f1 = { c: [r.c[0] - u[0] * (r.L / 2 - TIEFE / 2) - v[0] * sv * (TIEFE / 2 + W2 / 2), r.c[1] - u[1] * (r.L / 2 - TIEFE / 2) - v[1] * sv * (TIEFE / 2 + W2 / 2)], L: W2, T: TIEFE, ang: ang + Math.PI / 2 };
          var f2 = { c: [r.c[0] + u[0] * (r.L / 2 - TIEFE / 2) - v[0] * sv * (TIEFE / 2 + W2 / 2), r.c[1] + u[1] * (r.L / 2 - TIEFE / 2) - v[1] * sv * (TIEFE / 2 + W2 / 2)], L: W2, T: TIEFE, ang: ang + Math.PI / 2 };
          if (R.passt(f1) && R.passt(f2)) { kand.push({ typ: "hof", teile: [r, f1, f2] }); break; }
        }
        // Riegel + Punkthaus südlich
        zellen.forEach(function (c) {
          var p = { c: c, L: PUNKT, T: PUNKT, ang: ang };
          if (punktOk && c[1] < r.c[1] && R.passt(p) && abstandTeile(r, p) >= gapZw(r, p)) kand.push({ typ: "kombi", teile: [r, p] });
        });
      });
      // Punkthäuser: 1–3 mit Gebäudeabstand
      var punkte = punktOk ? zellen.map(function (c) { return { c: c, L: PUNKT, T: PUNKT, ang: ang }; }).filter(R.passt) : [];
      punkte.sort(function (x, y) { return y.c[1] - x.c[1]; });
      if (punkte.length) {
        var gew = [punkte[0]];
        punkte.forEach(function (p) { if (gew.length < 3 && gew.every(function (q) { return abstandTeile(p, q) >= gapZw(p, q); })) gew.push(p); });
        kand.push({ typ: "punkt", teile: gew.slice(0, 1) });
        if (gew.length > 1) kand.push({ typ: "punkt", teile: gew });
      }
      // Kleines MFH / Stadtvilla: kompaktes Volumen nach Geschossfläche bemessen (z. B. EFH-Parzelle -> 3–4 Wohnungen)
      if (villa.length) zellen.forEach(function (c) {
        for (var vi = 0; vi < villa.length; vi++) { var p = { c: c, L: villa[vi][0], T: villa[vi][1], ang: ang }; if (R.passt(p)) { kand.push({ typ: "villa", teile: [p] }); break; } }
      });
    });
    // Siedlung (grosse Parzellen): mehrere Bauten je Zeile und mehrere Zeilen, Abstände nach § 271 PBG
    if (R.flaeche > 2500) alleR.sort(function (x, y) { return y.L - x.L; }).slice(0, 3).forEach(function (r) {
      var u0 = [Math.cos(r.ang), Math.sin(r.ang)], vq = [-u0[1], u0[0]], sied = [], span = Math.sqrt(R.flaeche) * 1.5;
      for (var row = -8; row <= 8 && sied.length < 16; row++) {
        var off = row * (r.T + gapZw(r, r, vq)), c0 = [r.c[0] + vq[0] * off, r.c[1] + vq[1] * off];
        for (var s3 = -span; s3 <= span && sied.length < 16; s3 += 3) {
          var q = maxLaenge([c0[0] + u0[0] * s3, c0[1] + u0[1] * s3], r.T, r.ang, 14, Lmax);
          if (q && sied.every(function (x) { return abstandTeile(x, q) >= gapZw(x, q); })) { sied.push(q); s3 += q.L / 2; }
        }
      }
      if (sied.length > 2) kand.push({ typ: "siedlung", teile: sied });
    });
    var NAMEN = { siedlung: t("Siedlung", "Estate"), zeilen: t("Zeilenbebauung", "Parallel rows"), zeile: t("Zeile / Riegel", "Row / slab"), punkt: t("Punkthaus", "Point block"), winkel: t("Winkel", "L-shape"), hof: t("Hof / U-Form", "Courtyard / U"), kombi: t("Riegel + Punkt", "Slab + point"), villa: t("Kleines MFH / Stadtvilla", "Small apartment house") };
    var beste = {};
    kand.forEach(function (v) { v.dach = dach; v.name = NAMEN[v.typ]; if (opt && opt.nCap) v.nCap = opt.nCap; bewerten(v, a, k, R); });
    var ausMax = Math.max.apply(null, kand.filter(function (v) { return v.ok; }).map(function (v) { return Math.min(1, v.aus); }).concat([0.01]));
    kand.forEach(function (v) { if (v.ok) v.score = Math.round(v.score * (0.25 + 0.75 * Math.min(1, v.aus) / ausMax)); });   // grosse Areale: Varianten, die nur einen Bruchteil ausnützen, nach hinten
    kand.forEach(function (v) { if (v.ok && (!beste[v.typ] || v.score > beste[v.typ].score)) beste[v.typ] = v; });
    // Stadtvilla nur, wo sonst nichts Sinnvolles passt (kleine Parzellen) – sonst verdrängt sie effizientere Typen
    if (beste.villa && Object.keys(beste).length > 1 && k.gf >= 600) delete beste.villa;
    var liste = Object.keys(beste).map(function (x) { return beste[x]; }).sort(function (x, y) { return y.score - x.score; }).slice(0, 5);
    // Variante mit der grössten anrechenbaren Fläche immer zeigen (Maximum neben der besten Setzung)
    var maxV = null; kand.forEach(function (v) { if (v.ok && v.aus <= 1.001 && (!maxV || v.gf > maxV.gf + 0.5)) maxV = v; });
    if (maxV && liste.indexOf(maxV) < 0 && (!liste.length || maxV.gf > Math.max.apply(null, liste.map(function (x) { return x.gf; })) + 5)) liste.push(maxV);
    var gMax = Math.max.apply(null, liste.map(function (x) { return x.gf; }).concat([0]));
    liste.forEach(function (v) { v.max = v.gf >= gMax - 0.5; });
    return liste;
  }
  function gruende(v) {
    var g = [];
    g.push([v.aus > 0.85 && v.aus <= 1.001, t("Ausnützung ", "Density used ") + Math.round(v.aus * 100) + " %" + (v.aus > 1.001 ? t(" – überschritten!", " – exceeded!") : "")]);
    g.push([v.strasse > 0.7, v.strasse > 0.7 ? t("Adresse zur Strasse, Vorplatz und Zugang", "Address to the street, forecourt and access") : t("Bezug zur Strasse schwach", "Weak relation to the street")]);
    g.push([v.nord > 0.55, v.nord > 0.55 ? t("Volumen im Norden – Aussenraum im Süden", "Building to the north – garden to the south") : t("Volumen eher im Süden der Parzelle", "Building rather to the south")]);
    g.push([v.ow > 0.7, v.ow > 0.7 ? t("Hauptfassaden nach Süden", "Main facades facing south") : t("Ost-/Westorientierung", "East/west orientation")]);
    g.push([v.rand > 0.5, v.rand > 0.5 ? t("Luft zu den Nachbarn (mehr als Mindestabstand)", "Space to neighbours beyond minimum") : t("Am Mindestabstand zu den Nachbarn", "At minimum distance to neighbours")]);
    g.push([v.sued > 0.4, t("Besonnter Aussenraum Süd ", "Sunny southern open space ") + Math.round(v.sued * 100) + " %"]);
    return '<ul class="pz-gruende">' + g.map(function (x) { return '<li class="' + (x[0] ? "" : "m") + '">' + esc(x[1]) + "</li>"; }).join("") + "</ul>";
  }

  /* ---------- 3D-Darstellung der Volumen (Dach, Lukarnen, Fenster, Balkone, Eingang) ---------- */
  var FARBE = { "2.5": "#8fb7d6", "3.5": "#6cc08b", "4.5": "#e2b04a", "5.5": "#e0708f", kern: "#9a978f" };
  var NEIGUNG = 35 * Math.PI / 180;
  var PRAES_FARBE = { "2.5": "#a9bfcf", "3.5": "#b7c9a6", "4.5": "#e2c388", "5.5": "#d8a293", kern: "#8f8c85" };
  function zeigeVolumen(v, mix, opt) {
    opt = opt || {};
    letzte = { v: v, mix: mix, opt: opt }; letzteBestand = false;
    if (bodenH == null) return;   // Bodenhöhe der neuen Parzelle noch unterwegs – boden() zeichnet nach
    var P = !!opt.praes, X = opt.explo ? 2.8 : 0, PAL = P ? PRAES_FARBE : FARBE;
    karte().then(function () {
      var C = C3; ds.entities.values.filter(function (e) { return e._pzVol; }).forEach(function (e) { ds.entities.remove(e); });
      function add(o) { var e = ds.entities.add(o); e._pzVol = 1; return e; }
      var b0 = hBei(mitte(v.teile.map(function (p) { return p.c; }))), R = aktuellR;
      function zOf(g) { return b0 + g * GH + g * X; }
      ds.entities.values.forEach(function (e) { if (e._pzArbeit) e.show = !P; });
      if (P && aktuell && aktuell.k && aktuell.k.ring) {      // Grundstück als helle Modellplatte mit feiner Kante
        var ring = aktuell.k.ring, rr = llArr(ring); rr.push(rr[0], rr[1]);
        add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(ring)), material: C.Color.WHITE, classificationType: C.ClassificationType.TERRAIN } });
        add({ polyline: { positions: C.Cartesian3.fromDegreesArray(rr), width: 1.5, material: C.Color.fromCssColorString("#2f2d29"), clampToGround: true } });
      }
      var BESTAND = C.Color.fromCssColorString("#b8b3aa"), WEISS = C.Color.fromCssColorString("#fbfaf7"), GLAS = C.Color.fromCssColorString("#3d4b57"), BAND = C.Color.fromCssColorString("#cfcac0"), DACH = C.Color.fromCssColorString("#b9b2a6"), ORANGE = C.Color.fromCssColorString("#f15d30");
      function quad(p1, p2, z1, z2, farbe, off, n) {          // senkrechte Fläche p1–p2 von z1 bis z2, um off nach aussen versetzt
        var o = n ? [n[0] * off, n[1] * off] : [0, 0];
        var a1 = [p1[0] + o[0], p1[1] + o[1]], a2 = [p2[0] + o[0], p2[1] + o[1]];
        add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArrayHeights(llArr([a1], z1).concat(llArr([a2], z1), llArr([a2], z2), llArr([a1], z2))), perPositionHeight: true, material: farbe } });
      }
      function flaecheH(pts, hs, farbe) { var arr = []; pts.forEach(function (p, i) { arr = arr.concat(llArr([p], hs[i])); }); add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArrayHeights(arr), perPositionHeight: true, material: farbe } }); }
      var strasseKanten = R ? R.kanten.filter(function (e) { return e.strasse; }) : [];
      if (!P && !v.bestandN) bestandUmriss(add, C);
      v.teile.forEach(function (p, ti) {
        var r = ecken(p), H = v.n * GH, cz = p.c, s0 = sockelUnter(r);
        if (s0 < b0 - 0.4) add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(r)), height: s0, extrudedHeight: b0, material: C.Color.fromCssColorString(P ? "#d9d5cc" : "#a8a397") } });   // Hang: Sockel bis zum Gelände
        // Körper (oder Wohnungen geschossweise)
        if (mix && mix.teile[ti]) {
          mix.teile[ti].forEach(function (st) { st.felder.forEach(function (f) {
            add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(f.r)), height: zOf(st.g) + 0.12, extrudedHeight: zOf(st.g) + GH - 0.12, material: C.Color.fromCssColorString(PAL[f.typ]).withAlpha(P ? 1 : 0.96), outline: true, outlineColor: P ? C.Color.fromCssColorString("#2f2d29").withAlpha(0.75) : C.Color.WHITE.withAlpha(0.9) } });
          }); });
        } else if (v.n > (v.bestandN || 0)) add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(r)), height: b0 + (v.bestandN || 0) * GH, extrudedHeight: b0 + H, material: WEISS } });
        if (v.bestandN) add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(r)), height: b0, extrudedHeight: b0 + v.bestandN * GH - (P && X ? 0.1 : 0), material: BESTAND, outline: P, outlineColor: C.Color.fromCssColorString("#2f2d29").withAlpha(0.75) } });
        // Geschossbänder (in der Präsentation: nur Kanten)
        for (var g = (v.bestandN || 0) + 1; g <= (P ? 0 : v.n); g++) {
          var gr = r.map(function (q) { return [cz[0] + (q[0] - cz[0]) * 1.004, cz[1] + (q[1] - cz[1]) * 1.004]; });
          add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(gr)), height: b0 + g * GH - 0.28, extrudedHeight: b0 + g * GH, material: BAND } });
        }
        // Fassaden: Fenster, Balkone (Süd), Eingang (Strasse)
        var seiten = [[r[0], r[1]], [r[1], r[2]], [r[2], r[3]], [r[3], r[0]]];
        if (!P && v.teile.length <= 3) seiten.forEach(function (sd) {   // ab 4 Baukörpern ohne Fenster/Balkone (Anzahl 3D-Objekte, Handy)
          var n = aussenNormale(sd[0], sd[1], cz), Ls = Math.hypot(sd[1][0] - sd[0][0], sd[1][1] - sd[0][1]), e = [(sd[1][0] - sd[0][0]) / Ls, (sd[1][1] - sd[0][1]) / Ls];
          var sued = n[1] < -0.5, schritt = sued ? 3.0 : 3.4, anz = Math.floor((Ls - 1.6) / schritt);
          var start = (Ls - (anz - 1) * schritt) / 2;
          for (var g2 = v.bestandN || 0; g2 < v.n; g2++) {
            for (var w = 0; w < anz; w++) {
              var m = start + w * schritt, wb = sued ? 1.9 : 1.3, z1 = b0 + g2 * GH + (sued ? 0.15 : 0.95), z2 = b0 + g2 * GH + 2.35;
              if (g2 === 0 && !mix && strasseKanten.length && w === Math.floor(anz / 2) && isStrassenSeite(sd, n)) { z1 = b0 + 0.05; z2 = b0 + 2.6; wb = 2.2; }
              quad([sd[0][0] + e[0] * (m - wb / 2), sd[0][1] + e[1] * (m - wb / 2)], [sd[0][0] + e[0] * (m + wb / 2), sd[0][1] + e[1] * (m + wb / 2)], z1, z2, GLAS, 0.06, n);
            }
            // Balkone an der Südfassade (je ca. 9 m eine Loggia/Balkonplatte)
            if (sued && g2 > 0 && Ls > 8) {
              for (var bk = 4.5; bk + 2.2 < Ls; bk += 9) {
                var a1 = [sd[0][0] + e[0] * (bk - 2.2), sd[0][1] + e[1] * (bk - 2.2)], a2 = [sd[0][0] + e[0] * (bk + 2.2), sd[0][1] + e[1] * (bk + 2.2)];
                var pl = [a1, a2, [a2[0] + n[0] * 2, a2[1] + n[1] * 2], [a1[0] + n[0] * 2, a1[1] + n[1] * 2]];
                add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(pl)), height: b0 + g2 * GH - 0.22, extrudedHeight: b0 + g2 * GH, material: WEISS } });
                quad(pl[3], pl[2], b0 + g2 * GH, b0 + g2 * GH + 1.0, C.Color.WHITE.withAlpha(0.55), 0, null);
              }
            }
          }
          // Eingang: Vordach zur Strasse
          if (!mix && !v.bestandN && isStrassenSeite(sd, n) && ti === 0) {
            var mm = Ls / 2, c1 = [sd[0][0] + e[0] * (mm - 1.8), sd[0][1] + e[1] * (mm - 1.8)], c2 = [sd[0][0] + e[0] * (mm + 1.8), sd[0][1] + e[1] * (mm + 1.8)];
            var vd = [c1, c2, [c2[0] + n[0] * 1.6, c2[1] + n[1] * 1.6], [c1[0] + n[0] * 1.6, c1[1] + n[1] * 1.6]];
            add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(vd)), height: b0 + 2.7, extrudedHeight: b0 + 2.9, material: ORANGE } });
            var tuer = [sd[0][0] + e[0] * mm + n[0] * 0.5, sd[0][1] + e[1] * mm + n[1] * 0.5];
            var se = strasseKanten.reduce(function (bst, k2) { var d = distSeg(tuer, k2.a, k2.b); return !bst || d < bst.d ? { d: d, k: k2 } : bst; }, null);
            if (se) {
              var kk = se.k, dx = kk.b[0] - kk.a[0], dy = kk.b[1] - kk.a[1], L2 = dx * dx + dy * dy, tt = Math.max(0, Math.min(1, ((tuer[0] - kk.a[0]) * dx + (tuer[1] - kk.a[1]) * dy) / L2));
              var sp = [kk.a[0] + dx * tt + kk.n[0] * 0.5, kk.a[1] + dy * tt + kk.n[1] * 0.5];
              add({ polyline: { positions: C.Cartesian3.fromDegreesArray(llArr([sp, tuer])), width: 7, material: C.Color.fromCssColorString("#d6d1c7"), clampToGround: true } });
            }
          }
        });
        // Dach
        var z0 = P ? zOf(v.n) : b0 + H;
        if (v.dach === "flach" || (v.dach === "attika" && !v.dg)) {
          add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(r)), height: z0, extrudedHeight: z0 + 0.5, material: WEISS } });
        } else if (v.dach === "attika") {
          var u0 = [Math.cos(p.ang), Math.sin(p.ang)], vv = [-u0[1], u0[0]], nordV = vv[1] >= 0 ? 1 : -1;
          var att = { c: [p.c[0] + vv[0] * nordV * p.T * 0.12, p.c[1] + vv[1] * nordV * p.T * 0.12], L: p.L * 0.82, T: p.T * 0.7, ang: p.ang };
          add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(ecken(att))), height: z0, extrudedHeight: z0 + GH, material: mix ? C.Color.fromCssColorString(PAL["4.5"]) : WEISS, outline: P, outlineColor: C.Color.fromCssColorString("#2f2d29").withAlpha(0.75) } });
          add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(ecken(att))), height: z0 + GH, extrudedHeight: z0 + GH + 0.35, material: BAND } });
          if (!P) r.forEach(function (q, i) { quad(q, r[(i + 1) % 4], z0, z0 + 1.0, C.Color.WHITE.withAlpha(0.5), 0, null); });   // Geländer
          var ae = ecken(att);
          if (!P) [[ae[0], ae[1]], [ae[2], ae[3]]].forEach(function (sd) { var n = aussenNormale(sd[0], sd[1], att.c); if (n[1] < -0.3) { var Ls = Math.hypot(sd[1][0] - sd[0][0], sd[1][1] - sd[0][1]); quad([sd[0][0] + (sd[1][0] - sd[0][0]) * 0.08, sd[0][1] + (sd[1][1] - sd[0][1]) * 0.08], [sd[0][0] + (sd[1][0] - sd[0][0]) * 0.92, sd[0][1] + (sd[1][1] - sd[0][1]) * 0.92], z0 + 0.1, z0 + 2.4, GLAS, 0.06, n); } });
        } else {
          // Sattel- oder Walmdach mit Vordach; First parallel zur Längsseite
          var lang = p.L >= p.T, Lr = lang ? p.L : p.T, Tr = lang ? p.T : p.L, ang2 = lang ? p.ang : p.ang + Math.PI / 2;
          var u1 = [Math.cos(ang2), Math.sin(ang2)], v1 = [-u1[1], u1[0]], ue = 0.6;
          function P(s, t2) { return [p.c[0] + u1[0] * s + v1[0] * t2, p.c[1] + u1[1] * s + v1[1] * t2]; }
          var hl = Lr / 2 + ue, ht = Tr / 2 + ue, fh = (Tr / 2) * Math.tan(NEIGUNG), zt = z0 - ue * Math.tan(NEIGUNG), walm = v.dach === "walm";
          var fA = walm ? Lr / 2 - Tr / 2 : hl;
          flaecheH([P(-hl, -ht), P(hl, -ht), P(fA, 0), P(-fA, 0)], [zt, zt, z0 + fh, z0 + fh], DACH);
          flaecheH([P(-hl, ht), P(hl, ht), P(fA, 0), P(-fA, 0)], [zt, zt, z0 + fh, z0 + fh], DACH);
          if (walm) {
            flaecheH([P(-hl, -ht), P(-hl, ht), P(-fA, 0)], [zt, zt, z0 + fh], DACH);
            flaecheH([P(hl, -ht), P(hl, ht), P(fA, 0)], [zt, zt, z0 + fh], DACH);
          } else {
            flaecheH([P(-Lr / 2, -Tr / 2), P(-Lr / 2, Tr / 2), P(-Lr / 2, 0)], [z0, z0, z0 + fh], WEISS);   // Giebel
            flaecheH([P(Lr / 2, -Tr / 2), P(Lr / 2, Tr / 2), P(Lr / 2, 0)], [z0, z0, z0 + fh], WEISS);
          }
          // Lukarnen auf der Südseite (gesamt höchstens 1/3 der Fassadenlänge)
          if (v.lukarnen && v.dg) {
            var suedT = (v1[1] < 0 ? 1 : -1) * Tr / 2, anzL = Math.max(1, Math.floor(Lr / 3 / 2.6)), bL = 2.2, abst = Lr / (anzL + 1);
            for (var li = 1; li <= anzL; li++) {
              var s0 = -Lr / 2 + li * abst, tf = suedT * 0.55, zf = z0 + (Tr / 2 - Math.abs(tf)) * Math.tan(NEIGUNG);
              var tb = suedT * 0.05, sg = suedT > 0 ? 1 : -1;
              var basis = [P(s0 - bL / 2, tf), P(s0 + bL / 2, tf), P(s0 + bL / 2, tb), P(s0 - bL / 2, tb)];
              add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(basis)), height: zf - 0.2, extrudedHeight: zf + 1.6, material: WEISS } });
              flaecheH([P(s0 - bL / 2 - 0.2, tf + sg * 0.3), P(s0 + bL / 2 + 0.2, tf + sg * 0.3), P(s0 + bL / 2 + 0.2, tb), P(s0 - bL / 2 - 0.2, tb)], [zf + 1.6, zf + 1.6, zf + 1.9, zf + 1.9], DACH);
              var nf = [v1[0] * sg, v1[1] * sg];
              quad(P(s0 - 0.7, tf), P(s0 + 0.7, tf), zf + 0.1, zf + 1.4, GLAS, 0.05, nf);
            }
          }
        }
      });
      V3.scene.requestRender();
    });
  }
  var aktuellBestand = [];
  function bestandUmriss(add, C) {               // abzubrechender Bestand: gestrichelter Umriss am Boden
    aktuellBestand.forEach(function (x) { var rr = llArr(x.ring); rr.push(rr[0], rr[1]);
      add({ polyline: { positions: C.Cartesian3.fromDegreesArray(rr), width: 2, material: new C.PolylineDashMaterialProperty({ color: C.Color.fromCssColorString("#6f6a62"), dashLength: 8 }), clampToGround: true } }); });
  }
  var letzteBestand = false, hangE = null;
  function ebene(pts, hs, c) {                  // Ausgleichsebene durch die Grenzpunkte (Neigung), Höhe im Zentrum = bodenH
    var P = pts.map(function (q, i) { return { x: q[0] - c[0], y: q[1] - c[1], h: hs[i] }; }).filter(function (q) { return q.h != null; });
    if (P.length < 4) return null;
    var n = P.length, mx = 0, my = 0, mh = 0; P.forEach(function (q) { mx += q.x / n; my += q.y / n; mh += q.h / n; });
    var sxx = 0, syy = 0, sxy = 0, sxh = 0, syh = 0; P.forEach(function (q) { var x = q.x - mx, y = q.y - my, h = q.h - mh; sxx += x * x; syy += y * y; sxy += x * y; sxh += x * h; syh += y * h; });
    var det = sxx * syy - sxy * sxy; if (Math.abs(det) < 1e-6) return null;
    var ga = (sxh * syy - syh * sxy) / det, gb = (syh * sxx - sxh * sxy) / det;
    return Math.hypot(ga, gb) > 1.5 ? null : { c: c, ga: ga, gb: gb };
  }
  function hBei(p) { return bodenH + (hangE ? hangE.ga * (p[0] - hangE.c[0]) + hangE.gb * (p[1] - hangE.c[1]) : 0); }
  function sockelUnter(r) { return Math.min.apply(null, r.map(hBei)) - 0.3; }   // tiefster Geländepunkt unter der Grundfläche
  function mitte(r) { return r.reduce(function (s, q) { return [s[0] + q[0] / r.length, s[1] + q[1] / r.length]; }, [0, 0]); }
  function zeigeBestand() {                     // nur Bestand anzeigen (kein Neubau möglich)
    letzteBestand = true; letzte = null; if (bodenH == null) return;
    karte().then(function () {
      var C = C3; ds.entities.values.filter(function (e) { return e._pzVol; }).forEach(function (e) { ds.entities.remove(e); });
      aktuellBestand.forEach(function (x) { var e = ds.entities.add({ polygon: { hierarchy: C.Cartesian3.fromDegreesArray(llArr(x.ring)), height: sockelUnter(x.ring), extrudedHeight: hBei(mitte(x.ring)) + (x.geschosse || 2) * GH, material: C.Color.fromCssColorString("#b8b3aa") } }); e._pzVol = 1; });
      V3.scene.requestRender();
    });
  }
  function isStrassenSeite(sd, n) {
    var R = aktuellR; if (!R) return false;
    var m = [(sd[0][0] + sd[1][0]) / 2, (sd[0][1] + sd[1][1]) / 2];
    return R.kanten.some(function (e) { if (!e.strasse) return false; var en = e.n; return en[0] * n[0] + en[1] * n[1] > 0.7 && distSeg(m, e.a, e.b) < 25; });
  }

  /* ---------- Wohnungsmix ---------- */
  var mixAnteile = { "2.5": 30, "3.5": 40, "4.5": 25, "5.5": 5 };
  function mixRechnen(v) {
    var nwf = NWF[standard], zaehl = { "2.5": 0, "3.5": 0, "4.5": 0, "5.5": 0 }, flaecheSum = 0, ziel = {}, total = 0, summe = 0;
    Object.keys(mixAnteile).forEach(function (x) { summe += mixAnteile[x]; });
    Object.keys(mixAnteile).forEach(function (x) { ziel[x] = summe ? mixAnteile[x] / summe : 0; });
    function naechster() { var best = null, bv = -1e9; Object.keys(ziel).forEach(function (x) { if (!ziel[x]) return; var d = ziel[x] * (total + 1) - zaehl[x]; if (d > bv) { bv = d; best = x; } }); return best || "3.5"; }
    var teile = v.teile.map(function (p) {
      var r = ecken(p), lang = p.L >= p.T, L = lang ? p.L : p.T, T = lang ? p.T : p.L;
      var a0 = lang ? r[0] : r[1], u = lang ? [r[1][0] - r[0][0], r[1][1] - r[0][1]] : [r[2][0] - r[1][0], r[2][1] - r[1][1]], w = lang ? [r[3][0] - r[0][0], r[3][1] - r[0][1]] : [r[0][0] - r[1][0], r[0][1] - r[1][1]];
      var punkt = L < T * 1.35, stock = [];
      for (var g = v.bestandN || 0; g < v.n; g++) {
        var felder = [], pos = 0, seit = 0;
        while (pos < L - 0.1) {
          var kernJetzt = punkt ? (felder.length === 1) : (felder.length === 0 && L > 24) || seit >= 24;
          if (kernJetzt && !felder.some(function (f) { return f.typ === "kern" && punkt; })) { var kb = Math.min(5.5, L - pos); felder.push({ typ: "kern", a: pos, b: pos + kb }); pos += kb; seit = 0; continue; }
          var typ = naechster(), br = punkt ? nwf[typ] / (T * 0.5) : nwf[typ] / ((T - 1.2) * 0.88);
          if (pos + br > L + 0.5) {
            var platz = (L - pos) * (punkt ? T * 0.5 : (T - 1.2) * 0.88), klein = L - pos >= 5 && Object.keys(nwf).filter(function (x) { return nwf[x] <= platz && ziel[x]; }).sort(function (x, y) { return nwf[y] - nwf[x]; })[0];
            if (klein) { typ = klein; br = L - pos; } else { if (felder.length) felder[felder.length - 1].b = L; break; }
          }
          felder.push({ typ: typ, a: pos, b: Math.min(L, pos + br) }); pos += br; seit += br; zaehl[typ]++; total++; flaecheSum += nwf[typ];
        }
        stock.push({ g: g, felder: felder.map(function (f) { var s0 = f.a / L, s1 = f.b / L; f.r = [[a0[0] + u[0] * s0, a0[1] + u[1] * s0], [a0[0] + u[0] * s1, a0[1] + u[1] * s1], [a0[0] + u[0] * s1 + w[0], a0[1] + u[1] * s1 + w[1]], [a0[0] + u[0] * s0 + w[0], a0[1] + u[1] * s0 + w[1]]]; return f; }) });
      }
      return stock;
    });
    if (v.dg) v.teile.forEach(function (p) {
      var rest = p.L * p.T * v.dg * EFF;
      for (;;) {
        var typ = naechster(); if (nwf[typ] > rest) typ = Object.keys(nwf).filter(function (x) { return nwf[x] <= rest && ziel[x]; }).sort(function (x, y) { return nwf[y] - nwf[x]; })[0];
        if (!typ) break; zaehl[typ]++; total++; flaecheSum += nwf[typ]; rest -= nwf[typ];
      }
    });
    return { teile: teile, zaehl: zaehl, total: total, nwf: flaecheSum };
  }
  /* ---------- Axo-Renderer: freigestelltes Modell als Architekturgrafik (Canvas) ---------- */
  // Eigene Darstellung statt 3D-Karte: runde Modellplatte, Strassen hellgrau, Nachbarn als weisse Kartonvolumen,
  // Projekt in Farben je Wohnungstyp, Licht aus Südwesten, Schlagschatten, feine Kanten. Wird auch fürs PDF verwendet.
  var SONNE = (function () { var v = [-0.82, -0.2, 0.6], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
  function hexRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function ton(h, f) { var c = hexRgb(h); return "rgb(" + c.map(function (x) { return Math.round(Math.min(255, x * f)); }).join(",") + ")"; }
  function gwrLaden(umg) {
    if (gwrHoehen) return Promise.resolve(gwrHoehen);
    var xs = [], ys = []; umg.gebaeude.forEach(function (r) { r.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
    if (!xs.length) return Promise.resolve({});
    var a = wgs(Math.min.apply(null, xs), Math.min.apply(null, ys)), b = wgs(Math.max.apply(null, xs), Math.max.apply(null, ys)), env = [a[0], a[1], b[0], b[1]].join(",");
    var u = "https://api3.geo.admin.ch/rest/services/api/MapServer/identify?geometryType=esriGeometryEnvelope&layers=all:ch.bfs.gebaeude_wohnungs_register&tolerance=0&sr=4326&returnGeometry=false&limit=200&imageDisplay=500,500,96&geometry=" + env + "&mapExtent=" + env;
    return json(u).then(function (r) { var h = {}, at2 = {}; (r.results || []).forEach(function (x) { var at = x.attributes || x.properties || {}; at2[String(at.egid)] = at; if (at.gastw) h[String(at.egid)] = at.gastw * 3 + 1; }); gwrHoehen = h; gwrAttr = at2; return h; }).catch(function () { gwrHoehen = {}; gwrAttr = {}; return {}; });
  }
  function szene(v, mix, explo, eng) {
    // Alles in lokalen Metern um die Parzellenmitte; Prismen {pts, z0, z1, farbe, kante} und Flächen {p3, farbe}
    var k = aktuell.k, ring = k.ring, c = ring.reduce(function (s2, q) { return [s2[0] + q[0] / ring.length, s2[1] + q[1] / ring.length]; }, [0, 0]);
    var L = function (p) { return [p[0] - c[0], p[1] - c[1]]; };
    var rad = Math.max.apply(null, ring.map(function (q) { return Math.hypot(q[0] - c[0], q[1] - c[1]); }));
    var R = eng ? Math.max(26, rad * 1.18 + 6) : Math.max(40, rad * 1.6 + 14), X = explo ? 2.8 : 0, prismen = [], flaechen = [];
    var umg = aktuellUmg || { gebaeude: [], strassen: [] }, hoehen = gwrHoehen || {};
    umg.gebaeude.forEach(function (r) {
      var m = r.reduce(function (s2, q) { return [s2[0] + q[0] / r.length, s2[1] + q[1] / r.length]; }, [0, 0]);
      if (Math.hypot(m[0] - c[0], m[1] - c[1]) > R - 4) return;
      if (innen(ring, m[0], m[1])) return;                          // Bestand auf der Parzelle entfällt
      prismen.push({ pts: r.map(L), z0: 0, z1: hoehen[r.egid] || 8, farbe: "#fbfaf7", kante: "rgba(60,58,54,.38)", kontext: true });
    });
    var PAL = PRAES_FARBE;
    v.teile.forEach(function (p, ti) {
      if (mix && mix.teile[ti]) mix.teile[ti].forEach(function (st) { st.felder.forEach(function (f) {
        prismen.push({ pts: f.r.map(L), z0: st.g * GH + st.g * X, z1: (st.g + 1) * GH + st.g * X - 0.05, farbe: PAL[f.typ], kante: "rgba(35,33,30,.8)", grp: ti, lvl: st.g, aussen: ecken(p).map(L) });
      }); });
      else if (v.n > (v.bestandN || 0)) prismen.push({ pts: ecken(p).map(L), z0: (v.bestandN || 0) * GH, z1: v.n * GH, farbe: "#fbfaf7", kante: "rgba(35,33,30,.8)", grp: ti, lvl: 0 });
      if (v.bestandN) prismen.push({ pts: ecken(p).map(L), z0: 0, z1: v.bestandN * GH - (X ? 0.05 : 0), farbe: "#b8b3aa", kante: "rgba(35,33,30,.8)", grp: ti, lvl: -1 });
      var z0 = v.n * GH + v.n * X;
      if (v.dach === "attika" && v.dg) {
        var u0 = [Math.cos(p.ang), Math.sin(p.ang)], vv = [-u0[1], u0[0]], nordV = vv[1] >= 0 ? 1 : -1;
        var att = { c: [p.c[0] + vv[0] * nordV * p.T * 0.12, p.c[1] + vv[1] * nordV * p.T * 0.12], L: p.L * 0.82, T: p.T * 0.7, ang: p.ang };
        prismen.push({ pts: ecken(att).map(L), z0: z0, z1: z0 + GH, farbe: mix ? PAL["4.5"] : "#fbfaf7", kante: "rgba(35,33,30,.8)", grp: ti, lvl: 999 });
      } else if (v.dach === "sattel" || v.dach === "walm") {
        var lang = p.L >= p.T, Lr = lang ? p.L : p.T, Tr = lang ? p.T : p.L, ang2 = lang ? p.ang : p.ang + Math.PI / 2;
        var u1 = [Math.cos(ang2), Math.sin(ang2)], v1 = [-u1[1], u1[0]], ue = 0.5, fh = Tr / 2 * Math.tan(NEIGUNG), walm = v.dach === "walm";
        var P = function (s2, t2, z) { var q = L([p.c[0] + u1[0] * s2 + v1[0] * t2, p.c[1] + u1[1] * s2 + v1[1] * t2]); return [q[0], q[1], z]; };
        var hl = Lr / 2 + ue, ht = Tr / 2 + ue, zt = z0 - ue * Math.tan(NEIGUNG), fA = walm ? Lr / 2 - Tr / 2 : hl, D = "#c9c2b6";
        flaechen.push({ p3: [P(-hl, -ht, zt), P(hl, -ht, zt), P(fA, 0, z0 + fh), P(-fA, 0, z0 + fh)], farbe: D, grp: ti });
        flaechen.push({ p3: [P(-hl, ht, zt), P(hl, ht, zt), P(fA, 0, z0 + fh), P(-fA, 0, z0 + fh)], farbe: D, grp: ti });
        if (walm) { flaechen.push({ p3: [P(-hl, -ht, zt), P(-hl, ht, zt), P(-fA, 0, z0 + fh)], farbe: D, grp: ti }); flaechen.push({ p3: [P(hl, -ht, zt), P(hl, ht, zt), P(fA, 0, z0 + fh)], farbe: D, grp: ti }); }
        else { flaechen.push({ p3: [P(-Lr / 2, -Tr / 2, z0), P(-Lr / 2, Tr / 2, z0), P(-Lr / 2, 0, z0 + fh)], farbe: "#fbfaf7", grp: ti }); flaechen.push({ p3: [P(Lr / 2, -Tr / 2, z0), P(Lr / 2, Tr / 2, z0), P(Lr / 2, 0, z0 + fh)], farbe: "#fbfaf7", grp: ti }); }
        if (v.lukarnen && v.dg) {
          var suedT = (v1[1] < 0 ? 1 : -1) * Tr / 2, anzL = Math.max(1, Math.floor(Lr / 3 / 2.6)), ab = Lr / (anzL + 1);
          for (var li = 1; li <= anzL; li++) {
            var s0 = -Lr / 2 + li * ab, tf = suedT * 0.55, zf = z0 + (Tr / 2 - Math.abs(tf)) * Math.tan(NEIGUNG);
            var b2 = [P(s0 - 1.1, tf, 0), P(s0 + 1.1, tf, 0), P(s0 + 1.1, suedT * 0.05, 0), P(s0 - 1.1, suedT * 0.05, 0)].map(function (q) { return [q[0], q[1]]; });
            prismen.push({ pts: b2, z0: zf - 0.2, z1: zf + 1.7, farbe: "#fbfaf7", kante: "rgba(35,33,30,.8)", ueber: true, grp: ti, lvl: 2000 });
          }
        }
      }
    });
    return { ring: ring.map(L), R: R, prismen: prismen, flaechen: flaechen, strassen: umg.strassen.map(function (r) { return r.map(L); }) };
  }
  function huelle2(pts) {
    pts = pts.slice().sort(function (a3, b3) { return a3[0] - b3[0] || a3[1] - b3[1]; });
    var kr = function (o, a3, b3) { return (a3[0] - o[0]) * (b3[1] - o[1]) - (a3[1] - o[1]) * (b3[0] - o[0]); }, lo = [], hi = [];
    pts.forEach(function (q) { while (lo.length >= 2 && kr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    pts.slice().reverse().forEach(function (q) { while (hi.length >= 2 && kr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); });
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  }
  // Verdeckungsordnung: A vor B zeichnen, wenn A hinter B liegt (Trennachse im Grundriss oder unter/über)
  function hinter(A, B, away) {
    var achsen = [];
    [A.poly, B.poly].forEach(function (P) { for (var i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l > 1e-6) achsen.push([-dy / l, dx / l]); } });
    for (var k = 0; k < achsen.length; k++) {
      var n = achsen[k], pa = A.poly.map(function (q) { return q[0] * n[0] + q[1] * n[1]; }), pb = B.poly.map(function (q) { return q[0] * n[0] + q[1] * n[1]; });
      var aMin = Math.min.apply(null, pa), aMax = Math.max.apply(null, pa), bMin = Math.min.apply(null, pb), bMax = Math.max.apply(null, pb), dot = n[0] * away[0] + n[1] * away[1];
      if (aMax <= bMin + 0.02 && Math.abs(dot) > 0.02) return dot > 0 ? -1 : 1;   // A auf der kleinen Seite: hinten, wenn n zum Betrachter zeigt
      if (bMax <= aMin + 0.02 && Math.abs(dot) > 0.02) return dot > 0 ? 1 : -1;
    }
    if (A.z1 <= B.z + 0.02) return 1;          // A unter B -> zuerst
    if (B.z1 <= A.z + 0.02) return -1;
    return 0;
  }
  function ordnen(items, away) {
    var n = items.length, nach = items.map(function () { return []; }), grad = items.map(function () { return 0; });
    for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) {
      var A = items[i].bb, B = items[j].bb;
      if (A && B && (A[2] <= B[0] + 0.5 || B[2] <= A[0] + 0.5 || A[3] <= B[1] + 0.5 || B[3] <= A[1] + 0.5)) continue;
      var r = hinter(items[i], items[j], away);
      if (r === 1) { nach[i].push(j); grad[j]++; } else if (r === -1) { nach[j].push(i); grad[i]++; }
    }
    var frei = [], out = [];
    for (var k = 0; k < n; k++) if (!grad[k]) frei.push(k);
    var tf = function (x, y) { return (items[y].d - items[x].d) || (items[x].z - items[y].z); };
    while (out.length < n) {
      if (!frei.length) {                      // Zyklus: tiefsten verbleibenden Körper nehmen
        var rest = []; for (var q = 0; q < n; q++) if (grad[q] >= 0 && out.indexOf(items[q]) < 0 && rest.indexOf(q) < 0) rest.push(q);
        rest.sort(tf); frei.push(rest[0]); grad[rest[0]] = 0;
      }
      frei.sort(tf); var x = frei.shift(); if (grad[x] < 0) continue; grad[x] = -1; out.push(items[x]);
      nach[x].forEach(function (y) { if (grad[y] > 0) { grad[y]--; if (!grad[y]) frei.push(y); } });
    }
    return out;
  }
  function zeichneAxo(cv, v, mix, opt) {
    opt = opt || {};
    var S = szene(v, mix, opt.explo, opt.eng), ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
    var phi = (opt.blick != null ? opt.blick : 225) * Math.PI / 180, el = 30 * Math.PI / 180;
    var away = [-Math.sin(phi), -Math.cos(phi)], rechts = [away[1], -away[0]];
    var maxZ = S.prismen.reduce(function (m2, p) { return Math.max(m2, p.z1); }, 10);
    var sk = Math.min(W / (S.R * 2.25), H / (S.R * 2 * Math.sin(el) + maxZ * Math.cos(el) + S.R * 0.5)), cx = W / 2, cy = H / 2 + maxZ * Math.cos(el) * sk * 0.35;
    function pr(x, y, z) { var u = x * rechts[0] + y * rechts[1], w = x * away[0] + y * away[1]; return [cx + u * sk, cy - (w * Math.sin(el) + (z || 0) * Math.cos(el)) * sk]; }
    function tiefe(x, y, z) { var w = x * away[0] + y * away[1]; return w * Math.cos(el) - z * Math.sin(el); }
    function pfad(pts) { ctx.beginPath(); pts.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); }
    // Hintergrund
    ctx.fillStyle = opt.hg || "#efece6"; ctx.fillRect(0, 0, W, H);
    // Modellplatte (Kreis) mit Kante
    var kreis = []; for (var i = 0; i < 96; i++) { var a2 = i / 96 * Math.PI * 2; kreis.push([Math.cos(a2) * S.R, Math.sin(a2) * S.R]); }
    var D = 1.6;
    ctx.fillStyle = "#d9d5cc"; ctx.beginPath();
    kreis.forEach(function (q, j) { var s2 = pr(q[0], q[1], -D); if (j) ctx.lineTo(s2[0], s2[1]); else ctx.moveTo(s2[0], s2[1]); }); ctx.closePath(); ctx.fill();
    for (var j = 0; j < kreis.length; j++) { var q1 = kreis[j], q2 = kreis[(j + 1) % kreis.length], nx = (q1[0] + q2[0]) / 2, ny = (q1[1] + q2[1]) / 2;
      if (nx * away[0] + ny * away[1] > 0) continue; var f = 0.78 + 0.22 * Math.max(0, (nx * SONNE[0] + ny * SONNE[1]) / S.R);
      pfad([pr(q1[0], q1[1], 0), pr(q2[0], q2[1], 0), pr(q2[0], q2[1], -D), pr(q1[0], q1[1], -D)]); ctx.fillStyle = ton("#e9e5dd", f); ctx.fill(); }
    pfad(kreis.map(function (q) { return pr(q[0], q[1], 0); })); ctx.fillStyle = "#f7f5f0"; ctx.fill();
    ctx.save(); pfad(kreis.map(function (q) { return pr(q[0], q[1], 0); })); ctx.clip();
    // Strassen
    ctx.fillStyle = "#dcd6ca"; S.strassen.forEach(function (r) { pfad(r.map(function (q) { return pr(q[0], q[1], 0); })); ctx.fill(); });
    // Parzelle
    pfad(S.ring.map(function (q) { return pr(q[0], q[1], 0); })); ctx.fillStyle = "#ffffff"; ctx.fill();
    ctx.setLineDash([6 * sk / 4, 4 * sk / 4]); ctx.lineWidth = Math.max(1, sk * 0.12); ctx.strokeStyle = "rgba(241,93,48,.9)"; ctx.stroke(); ctx.setLineDash([]);
    // Schlagschatten (Projektion entlang der Sonne auf z=0)
    ctx.fillStyle = "rgba(40,36,30,.16)"; ctx.beginPath();
    S.prismen.forEach(function (p) {
      var pts = []; p.pts.forEach(function (q) { pts.push([q[0], q[1]]); pts.push([q[0] - SONNE[0] / SONNE[2] * p.z1, q[1] - SONNE[1] / SONNE[2] * p.z1]); });
      pts.sort(function (a3, b3) { return a3[0] - b3[0] || a3[1] - b3[1]; });   // konvexe Hülle (immer gleicher Umlaufsinn -> Vereinigung)
      var kr = function (o, a3, b3) { return (a3[0] - o[0]) * (b3[1] - o[1]) - (a3[1] - o[1]) * (b3[0] - o[0]); }, lo = [], hi = [];
      pts.forEach(function (q) { while (lo.length >= 2 && kr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
      pts.slice().reverse().forEach(function (q) { while (hi.length >= 2 && kr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); });
      var hull = lo.slice(0, -1).concat(hi.slice(0, -1)).map(function (q) { return pr(q[0], q[1], 0); });
      hull.forEach(function (q, i3) { if (i3) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
    });
    ctx.fill("nonzero");
    ctx.restore();
    // Baukörper von hinten nach vorne (Mittelpunkt-Tiefe), Flächen eines Körpers zusammen zeichnen
    var items = [];
    S.prismen.forEach(function (p) {
      var pts = p.pts, n = pts.length, cxp = 0, cyp = 0; pts.forEach(function (q) { cxp += q[0] / n; cyp += q[1] / n; });
      var area = 0; for (var i2 = 0; i2 < n; i2++) area += pts[i2][0] * pts[(i2 + 1) % n][1] - pts[(i2 + 1) % n][0] * pts[i2][1];
      var ccw = area > 0, seiten = [];
      for (var e = 0; e < n; e++) {
        var a4 = pts[e], b4 = pts[(e + 1) % n], dx = b4[0] - a4[0], dy = b4[1] - a4[1], nn = ccw ? [dy, -dx] : [-dy, dx], ln = Math.hypot(nn[0], nn[1]) || 1; nn = [nn[0] / ln, nn[1] / ln];
        if (nn[0] * away[0] + nn[1] * away[1] >= 0) continue;              // Rückseite
        if (p.aussen && distRing([(a4[0] + b4[0]) / 2, (a4[1] + b4[1]) / 2], p.aussen) > 0.08) continue;   // Trennwand zwischen Wohnungen: unsichtbar
        var hell = 0.66 + 0.34 * Math.max(0, nn[0] * SONNE[0] + nn[1] * SONNE[1]);
        var mw = ((a4[0] + b4[0]) / 2) * away[0] + ((a4[1] + b4[1]) / 2) * away[1];
        seiten.push({ w: mw, p3: [[a4[0], a4[1], p.z0], [b4[0], b4[1], p.z0], [b4[0], b4[1], p.z1], [a4[0], a4[1], p.z1]], fill: ton(p.farbe, hell) });
      }
      seiten.sort(function (x, y) { return y.w - x.w; });
      seiten.push({ p3: pts.map(function (q) { return [q[0], q[1], p.z1]; }), fill: p.farbe });
      items.push({ d: tiefe(cxp, cyp, (p.z0 + p.z1) / 2) - (p.ueber ? 1.5 : 0), z: p.z0, z1: p.z1, poly: p.kontext ? huelle2(pts) : pts, faces: seiten, stroke: p.kante, grp: p.grp, lvl: p.lvl });
    });
    // Dachflächen je Baukörper als eigene Gruppe über dem obersten Geschoss
    var dachGruppen = {};
    S.flaechen.forEach(function (f) {
      var n = f.p3.length, m3 = [0, 0, 0]; f.p3.forEach(function (q) { m3[0] += q[0] / n; m3[1] += q[1] / n; m3[2] += q[2] / n; });
      var a5 = f.p3[0], b5 = f.p3[1], c5 = f.p3[2], u = [b5[0] - a5[0], b5[1] - a5[1], b5[2] - a5[2]], w2 = [c5[0] - a5[0], c5[1] - a5[1], c5[2] - a5[2]];
      var nn = [u[1] * w2[2] - u[2] * w2[1], u[2] * w2[0] - u[0] * w2[2], u[0] * w2[1] - u[1] * w2[0]], ln = Math.hypot(nn[0], nn[1], nn[2]) || 1; nn = nn.map(function (x) { return x / ln; }); if (nn[2] < 0) nn = nn.map(function (x) { return -x; });
      var hell = 0.7 + 0.3 * Math.max(0, nn[0] * SONNE[0] + nn[1] * SONNE[1] + nn[2] * SONNE[2]);
      var key = "d" + f.grp;
      var g = dachGruppen[key] || (dachGruppen[key] = { cx: m3[0], cy: m3[1], z: m3[2], faces: [], grp: f.grp });
      g.faces.push({ w: m3[0] * away[0] + m3[1] * away[1] - m3[2] * 0.01, p3: f.p3, fill: ton(f.farbe, hell) });
      g.punkte = (g.punkte || []).concat(f.p3); g.zmin = Math.min(g.zmin == null ? 1e9 : g.zmin, Math.min.apply(null, f.p3.map(function (q) { return q[2]; }))); g.zmax = Math.max(g.zmax || -1e9, Math.max.apply(null, f.p3.map(function (q) { return q[2]; })));
    });
    Object.keys(dachGruppen).forEach(function (kk) { var g = dachGruppen[kk]; g.faces.sort(function (x, y) { return y.w - x.w; }); items.push({ d: tiefe(g.cx, g.cy, g.z) - 0.5, z: g.zmin, z1: g.zmax, poly: huelle2(g.punkte.map(function (q) { return [q[0], q[1]]; })), faces: g.faces, stroke: "rgba(35,33,30,.8)", grp: g.grp, lvl: 1500 }); });
    items.forEach(function (it) {            // Bildschirm-Ausdehnung je Körper (nur überlappende Paare werden geordnet)
      var xs = [], ys = []; it.faces.forEach(function (f) { f.p3.forEach(function (q) { var sp = pr(q[0], q[1], q[2]); xs.push(sp[0]); ys.push(sp[1]); }); });
      it.bb = [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)];
    });
    var kontext = items.filter(function (it) { return it.grp == null; }), teile = {};
    items.forEach(function (it) { if (it.grp != null) (teile[it.grp] = teile[it.grp] || []).push(it); });
    Object.keys(teile).forEach(function (gk) {
      var lst = teile[gk], pts = [], z0 = 1e9, z1 = -1e9, xs = [], ys = [];
      lst.forEach(function (it) { it.poly.forEach(function (q) { pts.push(q); }); z0 = Math.min(z0, it.z); z1 = Math.max(z1, it.z1); xs.push(it.bb[0], it.bb[2]); ys.push(it.bb[1], it.bb[3]); });
      // innerhalb des Baukörpers: Geschoss für Geschoss von unten, im Geschoss nach Trennachsen, Attika/Dach/Lukarnen zuletzt
      var stufen = {}; lst.forEach(function (it) { (stufen[it.lvl] = stufen[it.lvl] || []).push(it); });
      var faces = [];
      Object.keys(stufen).map(Number).sort(function (a7, b7) { return a7 - b7; }).forEach(function (lv) {
        var wand = [], deckel = [];
        ordnen(stufen[lv], away).forEach(function (it) { it.faces.forEach(function (f) { var flach = f.p3.every(function (q) { return Math.abs(q[2] - f.p3[0][2]) < 1e-6; }); (flach && lv < 1500 ? deckel : wand).push({ f: f, stroke: it.stroke }); }); });
        faces.push.apply(faces, wand); faces.push.apply(faces, deckel);       // im Geschoss: erst alle Aussenwände, dann alle Deckel
      });
      kontext.push({ d: 0, z: z0, z1: z1, poly: huelle2(pts), bb: [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)], gruppe: faces });
    });
    items = ordnen(kontext, away);
    items.forEach(function (it) {
      (it.gruppe || it.faces.map(function (f) { return { f: f, stroke: it.stroke }; })).forEach(function (x) {
        pfad(x.f.p3.map(function (q) { return pr(q[0], q[1], q[2]); }));
        ctx.fillStyle = x.f.fill; ctx.fill(); ctx.lineJoin = "round"; ctx.lineWidth = Math.max(0.6, sk * 0.045); ctx.strokeStyle = x.stroke; ctx.stroke();
      });
    });
    // Nordpfeil
    var sc2 = W / 1400, np = [W - 64 * sc2, 64 * sc2], nr = 20 * sc2, ny1 = pr(0, 0, 0), ny2 = pr(0, 10, 0), dn = [ny2[0] - ny1[0], ny2[1] - ny1[1]], ldn = Math.hypot(dn[0], dn[1]) || 1; dn = [dn[0] / ldn, dn[1] / ldn];
    var qv = [-dn[1], dn[0]];
    ctx.lineWidth = Math.max(1, 1.2 * sc2); ctx.strokeStyle = "#2f2d29"; ctx.beginPath(); ctx.arc(np[0], np[1], nr, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#2f2d29"; ctx.beginPath(); ctx.moveTo(np[0] + dn[0] * nr * 0.8, np[1] + dn[1] * nr * 0.8);
    ctx.lineTo(np[0] - dn[0] * nr * 0.55 + qv[0] * nr * 0.42, np[1] - dn[1] * nr * 0.55 + qv[1] * nr * 0.42);
    ctx.lineTo(np[0] - dn[0] * nr * 0.25, np[1] - dn[1] * nr * 0.25);
    ctx.lineTo(np[0] - dn[0] * nr * 0.55 - qv[0] * nr * 0.42, np[1] - dn[1] * nr * 0.55 - qv[1] * nr * 0.42); ctx.closePath(); ctx.fill();
    ctx.font = "600 " + Math.round(12 * sc2) + "px Inter, Helvetica, Arial, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("N", np[0] + dn[0] * nr * 1.55, np[1] + dn[1] * nr * 1.55);
  }
  var axoCv = null, axoZustand = null;
  function axoAnzeigen(v, m) {
    var host = document.querySelector("[data-pz-karte]");
    if (!axoCv) {
      axoCv = document.createElement("canvas"); axoCv.className = "pz-axo"; axoCv.setAttribute("role", "img"); axoCv.setAttribute("aria-label", t("Axonometrie des Volumens", "Axonometric view of the massing"));
      host.appendChild(axoCv);
      var zieh = null;
      axoCv.addEventListener("pointerdown", function (e) { zieh = { x: e.clientX, b: blick }; axoCv.setPointerCapture(e.pointerId); });
      var raf = 0;
      axoCv.addEventListener("pointermove", function (e) { if (!zieh) return; blick = ((zieh.b - (e.clientX - zieh.x) * 0.35) % 360 + 360) % 360; if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (axoCv._malen) axoCv._malen(); }); });
      axoCv.addEventListener("pointercancel", function () { zieh = null; });
      axoCv.addEventListener("pointerup", function () { zieh = null; var bb = document.querySelectorAll(".pz-blick button"); Array.prototype.forEach.call(bb, function (b2) { b2.setAttribute("aria-pressed", +b2.dataset.h === Math.round(blick)); }); });
      window.addEventListener("resize", function () { if (axoZustand) malen(); });
    }
    axoZustand = { v: v, m: m }; axoCv.hidden = false;
    function malen() {
      if (!axoZustand) return;
      var r = host.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      axoCv.width = Math.round(r.width * dpr); axoCv.height = Math.round(r.height * dpr);
      zeichneAxo(axoCv, axoZustand.v, axoZustand.m, { explo: explo, blick: blick });
    }
    axoCv._malen = malen; malen();
    gwrLaden(aktuellUmg || { gebaeude: [] }).then(function () { if (axoZustand) malen(); });
  }
  function axoAus() { axoZustand = null; if (axoCv) axoCv.hidden = true; }
  var MOBIL = (function () { try { return matchMedia("(max-width: 900px), (pointer: coarse)").matches; } catch (e) { return false; } })();
  function axoBild(v, m, opt, w, h) {        // Handy: kleiner und als JPEG (Speicher – sonst lädt iOS die Seite neu)
    var f = MOBIL ? 0.55 : 1, cv = document.createElement("canvas"); cv.width = Math.round(w * f); cv.height = Math.round(h * f); zeichneAxo(cv, v, m, opt);
    var u = MOBIL ? cv.toDataURL("image/jpeg", 0.9) : cv.toDataURL("image/png"); cv.width = cv.height = 1; return u;
  }

  /* ---------- Präsentation: Volumen freigestellt als Axonometrie ---------- */
  var praesAn = false, explo = false, blick = 225;
  function praesentation(an, v, m) {
    var host = document.querySelector("[data-pz-karte]"), leg = host.querySelector(".pz-legende");
    ["pz-res", "pz-vol", "pz-edit"].forEach(function (c) { var e = root.querySelector("." + c); if (e && e.innerHTML) e.hidden = an; });
    root.querySelector(".pz-such").hidden = an; var h2 = document.querySelector(".pz-side .pz-h2"); if (h2) h2.hidden = an;
    if (!an) { if (leg) leg.remove(); axoAus(); praesAn = false; return; }
    praesAn = true;
    var k = aktuell.k, ring = k.ring, c = ring.reduce(function (s2, q) { return [s2[0] + q[0] / ring.length, s2[1] + q[1] / ring.length]; }, [0, 0]), cw = wgs(c[0], c[1]);
    var rad = Math.max.apply(null, ring.map(function (q) { return Math.hypot(q[0] - c[0], q[1] - c[1]); }));
    axoAnzeigen(v, m);
    if (!leg) { leg = el('<div class="pz-legende" aria-live="polite"></div>'); host.appendChild(leg); }
    var nwf = NWF[standard];
    leg.innerHTML = '<span class="eyebrow">' + t("Potenzialstudie", "Potential study") + '</span><b>' + esc(aktuell.re.MunicipalityName) + " · " + t("Parzelle ", "Plot ") + esc(aktuell.re.Number) + "</b><small>" + esc(aktuell.zoneKey || aktuell.zoneTxt) + " · " + esc(v.name) + " · " + v.n + " " + (v.n === 1 ? t("Geschoss", "storey") : t("Geschosse", "storeys")) + (v.dg ? " + " + (v.dach === "attika" ? "Attika" : "DG") : "") + "</small>" +
      "<ul>" + Object.keys(m.zaehl).filter(function (x) { return m.zaehl[x]; }).map(function (x) { return '<li><i style="background:' + PRAES_FARBE[x] + '"></i>' + x + " Zi. <span>" + m.zaehl[x] + " × " + nwf[x] + " m²</span></li>"; }).join("") + (m.teile.some(function (tt) { return tt.some(function (st) { return st.felder.some(function (f) { return f.typ === "kern"; }); }); }) ? '<li><i style="background:' + PRAES_FARBE.kern + '"></i>' + t("Erschliessung", "Circulation") + "</li>" : "") + (v.bestandN ? '<li><i style="background:#b8b3aa"></i>' + t("Bestand", "Existing") + " <span>" + v.bestandN + " " + (v.bestandN === 1 ? t("Geschoss", "storey") : t("Geschosse", "storeys")) + "</span></li>" : "") + "</ul>" +
      "<small>" + m.total + " " + t("Wohnungen", "apartments") + " · NWF " + zahl(m.nwf) + " m² · GF " + zahl(v.gf) + " m²</small>";
  }
  function renderMix(v) {
    var box = root.querySelector(".pz-mix"), m = mixRechnen(v), nwf = NWF[standard];
    var regler = Object.keys(mixAnteile).map(function (x) { return '<label><span><i style="background:' + PRAES_FARBE[x] + '"></i>' + x + ' Zi.</span><input type="range" min="0" max="100" step="5" value="' + mixAnteile[x] + '" data-typ="' + x + '" aria-label="' + t("Anteil ", "Share ") + x + ' Zi."><b>' + mixAnteile[x] + " %</b></label>"; }).join("");
    var zeilen = Object.keys(m.zaehl).map(function (x) { return m.zaehl[x] ? "<tr><td><i style=\"display:inline-block;width:10px;height:10px;border-radius:2px;background:" + PRAES_FARBE[x] + ";margin-right:6px\"></i>" + x + " Zi.</td><td>" + m.zaehl[x] + "</td><td>" + nwf[x] + " m²</td><td>" + zahl(m.zaehl[x] * nwf[x]) + " m²</td></tr>" : ""; }).join("");
    box.innerHTML = '<div class="pz-sek pz-praes"><h4>' + t("4 · Präsentation &amp; Wohnungsmix", "4 · Presentation &amp; unit mix") + '</h4>' +
      '<div class="pz-ansicht" role="group" aria-label="' + t("Ansicht", "View") + '">' +
      '<label class="pz-chkbox"><input type="checkbox" class="pz-explo"' + (explo ? " checked" : "") + "> " + t("Explosionsaxo (Geschosse auseinander)", "Exploded axonometric") + "</label>" +
      '<div class="pz-blick">' + [[225, "SW"], [135, "SO"], [315, "NW"], [45, "NO"]].map(function (b2) { return '<button type="button" data-h="' + b2[0] + '" aria-pressed="' + (blick === b2[0]) + '">' + t("von ", "from ") + b2[1] + "</button>"; }).join("") + "</div></div>" +
      '<p class="muted small">' + t("Anteile ergeben immer 100 % – die übrigen passen sich an.", "Shares always add up to 100 %.") + '</p><div class="pz-regler">' + regler + "</div>" +
      '<table class="pz-tab"><thead><tr><th>' + t("Typ", "Type") + "</th><th>" + t("Anz.", "No.") + "</th><th>Ø NWF</th><th>Total</th></tr></thead><tbody>" + zeilen + "</tbody><tfoot><tr><td>Total</td><td>" + m.total + "</td><td></td><td>" + zahl(m.nwf) + " m²</td></tr></tfoot></table>" +
      '<p class="muted small">' + (v.neuGF ? t("Neue Geschossfläche ", "New floor area ") + zahl(v.neuGF) : t("Geschossfläche ", "Floor area ") + zahl(v.gf)) + " m² · NWF/GF " + Math.round(m.nwf / (v.neuGF || v.gf) * 100) + " % · " + (!m.total ? t("Die neue Fläche reicht nicht für eine eigene Wohnung – sie erweitert bestehende Wohnungen. ", "The new area is too small for a separate unit – it extends existing ones. ") : "") + t("Ausbaustandard ", "Standard ") + standard + ". " + t("Wohnungen durchgesteckt (Wohnen Süd, Schlafen Nord). Werte vorläufig – Kalibrierung mit apb-Studien folgt.", "Provisional values.") + "</p>" +
      '<div class="pz-anfrage-box"><b>' + t("Interesse geweckt?", "Interested?") + "</b><p>" + t("Senden Sie uns den Entwurf – wir prüfen ihn und besprechen mit Ihnen die nächsten Schritte.", "Send us the draft – we will review it and discuss the next steps.") + '</p><button type="button" class="btn pz-anfrage">' + t("Entwurf senden / Gespräch vereinbaren", "Send draft / arrange a meeting") + '<span class="arr"></span></button></div>' +
      '<div class="pz-knoepfe"><button type="button" class="btn ghost pz-pdf">' + t("Potenzialstudie als PDF", "Potential study as PDF") + '</button><button type="button" class="btn ghost pz-mix-aus">' + t("← Zurück zum Entwerfen", "← Back to design") + "</button></div></div>";
    box.hidden = false;
    Array.prototype.forEach.call(box.querySelectorAll("input[type=range]"), function (inp) {
      inp.addEventListener("input", function () {
        var typ = inp.dataset.typ, neu = Math.min(100, +inp.value), rest = 100 - neu, andere = Object.keys(mixAnteile).filter(function (x) { return x !== typ; });
        var summe = andere.reduce(function (s2, x) { return s2 + mixAnteile[x]; }, 0);
        mixAnteile[typ] = neu;
        andere.forEach(function (x) { mixAnteile[x] = summe ? Math.round(mixAnteile[x] / summe * rest / 5) * 5 : Math.round(rest / andere.length / 5) * 5; });
        var diff = 100 - Object.keys(mixAnteile).reduce(function (s2, x) { return s2 + mixAnteile[x]; }, 0);
        if (diff) { var gr = andere.sort(function (x, y) { return mixAnteile[y] - mixAnteile[x]; })[0]; mixAnteile[gr] = Math.max(0, mixAnteile[gr] + diff); }
        Array.prototype.forEach.call(box.querySelectorAll("input[type=range]"), function (i2) { i2.value = mixAnteile[i2.dataset.typ]; i2.nextElementSibling.textContent = mixAnteile[i2.dataset.typ] + " %"; });
      });
      inp.addEventListener("change", function () { renderMix(v); });
    });
    box.querySelector(".pz-explo").addEventListener("change", function (e) { explo = e.target.checked; if (axoCv && axoCv._malen) axoCv._malen(); });
    Array.prototype.forEach.call(box.querySelectorAll(".pz-blick button"), function (b2) { b2.addEventListener("click", function () { blick = +b2.dataset.h; Array.prototype.forEach.call(box.querySelectorAll(".pz-blick button"), function (x) { x.setAttribute("aria-pressed", x === b2); }); if (axoCv && axoCv._malen) axoCv._malen(); }); });
    box.querySelector(".pz-pdf").addEventListener("click", function (e) { pdfErstellen(v, m, e.currentTarget); });
    box.querySelector(".pz-anfrage").addEventListener("click", function () { anfrageDialog(v, m); });
    box.querySelector(".pz-mix-aus").addEventListener("click", function () { box.hidden = true; praesentation(false); zeigeVolumen(v, null); root.querySelector(".pz-edit").scrollIntoView({ block: "start" }); });
    praesentation(true, v, m);
    var sd = document.querySelector(".pz-side"); if (sd) sd.scrollTop = 0;
  }

  /* ---------- Anfrage an apb (statische Seite: E-Mail-Programm mit vorausgefüllter Nachricht + PDF) ---------- */
  function keineLoesungHTML() {               // Box unter «geht nicht»-Erklärungen: persönliche Prüfung anfragen
    return '<div class="pz-anfrage-box pz-keine"><b>' + t("Das Tool findet gerade keine Lösung – wir schon?", "The tool finds no solution – we might.") + "</b><p>" + t("Viele Parzellen lassen sich mit Erfahrung trotzdem entwickeln: mit Näherbaurecht, Ausnahmen, Gestaltungsplan, Zusammenlegung oder einem klugen Umbau. Stellen Sie uns eine Anfrage – wir prüfen Ihre Parzelle persönlich.", "Many plots can still be developed with experience. Send us an enquiry – we will review your plot personally.") + '</p><button type="button" class="btn pz-anfrage-keine">' + t("Persönlich prüfen lassen / Erstgespräch vereinbaren", "Request a personal review / first meeting") + '<span class="arr"></span></button></div>';
  }
  function keineLoesungVerbinden(box) {
    Array.prototype.forEach.call(box.querySelectorAll(".pz-anfrage-keine"), function (b) {
      if (b._pz) return; b._pz = 1;
      b.addEventListener("click", function () {
        var sek = b.closest(".pz-sek") || box, hs = [].map.call(sek.querySelectorAll(".pz-hint.warn, .pz-auf .pz-hint"), function (x) { return x.innerText.replace(/\s+/g, " ").trim(); });
        anfrageDialog(null, null, { grund: hs.join("\n") });
      });
    });
  }
  function anfrageDialog(v, m, opt) {
    opt = opt || {};
    var a = aktuell, d = document.createElement("div");
    d.className = "pz-dlg"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "pz-dlg-t");
    d.innerHTML = '<form class="pz-dlg-in" novalidate><button type="button" class="pz-dlg-x" aria-label="' + t("Schliessen", "Close") + '">×</button>' +
      '<span class="eyebrow">' + t("Anfrage an apb architekten", "Enquiry to apb architekten") + '</span><h3 id="pz-dlg-t">' + esc(a.re.MunicipalityName) + " · " + t("Parzelle ", "Plot ") + esc(a.re.Number) + "</h3>" +
      (v ? '<p class="muted small">' + esc(v.name) + " · " + v.n + " " + (v.n === 1 ? t("Geschoss", "storey") : t("Geschosse", "storeys")) + " · GF " + zahl(v.gf) + " m² · " + m.total + " " + t("Wohnungen", "apartments") + "</p>" : '<p class="muted small">' + esc(a.zoneTxt || "") + " · " + zahl(a.re.LandRegistryArea) + " m² · " + t("Das Tool hat keine Lösung gefunden – wir prüfen die Parzelle persönlich.", "No automatic solution – we will review the plot personally.") + "</p>") +
      '<fieldset class="pz-wahl"><legend>' + t("Ihr Anliegen", "Your request") + "</legend>" +
      (v ? [["gespraech", t("Gespräch vereinbaren", "Arrange a meeting")], ["rueckruf", t("Rückruf", "Call back")], ["pruefen", t("Entwurf prüfen lassen", "Have the draft reviewed")]] : [["pruefen", t("Parzelle persönlich prüfen", "Personal review of the plot")], ["gespraech", t("Erstgespräch vereinbaren", "Arrange a first meeting")], ["rueckruf", t("Rückruf", "Call back")]]).map(function (o, i) { return '<label><input type="radio" name="anliegen" value="' + o[1] + '"' + (i ? "" : " checked") + "> " + o[1] + "</label>"; }).join("") + "</fieldset>" +
      '<label class="pz-f"><span>' + t("Name", "Name") + ' *</span><input name="name" required autocomplete="name"></label>' +
      '<label class="pz-f"><span>' + t("E-Mail", "Email") + ' *</span><input name="mail" type="email" required autocomplete="email"></label>' +
      '<label class="pz-f"><span>' + t("Telefon", "Phone") + '</span><input name="tel" type="tel" autocomplete="tel"></label>' +
      '<label class="pz-f"><span>' + t("Rolle", "Role") + '</span><select name="rolle"><option>' + t("Eigentümer/in", "Owner") + "</option><option>" + t("Kaufinteressent/in", "Prospective buyer") + "</option><option>" + t("Investor/in, Entwickler/in", "Investor, developer") + "</option><option>" + t("Andere", "Other") + "</option></select></label>" +
      '<label class="pz-f"><span>' + t("Terminwunsch", "Preferred date") + '</span><input name="termin" placeholder="' + t("z. B. nächste Woche, vormittags", "e.g. next week, mornings") + '"></label>' +
      '<label class="pz-f"><span>' + t("Nachricht", "Message") + '</span><textarea name="msg" rows="3"></textarea></label>' +
      '<p class="pz-err" role="alert" hidden></p>' +
      '<button type="submit" class="btn">' + t("E-Mail vorbereiten", "Prepare email") + '<span class="arr"></span></button>' +
      '<p class="muted small">' + (v ? t("Ihr E-Mail-Programm öffnet sich mit allen Angaben an info@apb-architekten.ch. Gleichzeitig wird die Potenzialstudie als PDF heruntergeladen – bitte hängen Sie sie der E-Mail an. Lieber direkt? +41 44 944 60 80.", "Your email program opens with all details; the PDF is downloaded – please attach it.") : t("Ihr E-Mail-Programm öffnet sich mit allen Angaben zur Parzelle an info@apb-architekten.ch. Lieber direkt? +41 44 944 60 80.", "Your email program opens with all plot details. Prefer to call? +41 44 944 60 80.")) + "</p></form>";
    document.body.appendChild(d);
    var f = d.querySelector("form"), zu = function () { d.remove(); document.removeEventListener("keydown", esc2); }, esc2 = function (e) { if (e.key === "Escape") zu(); };
    document.addEventListener("keydown", esc2);
    d.querySelector(".pz-dlg-x").addEventListener("click", zu);
    d.addEventListener("click", function (e) { if (e.target === d) zu(); });
    f.name.focus();
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = f.querySelector(".pz-err");
      if (!f.name.value.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.mail.value.trim())) { err.textContent = t("Bitte Name und eine gültige E-Mail-Adresse angeben.", "Please enter your name and a valid email address."); err.hidden = false; return; }
      var anl = f.querySelector("input[name=anliegen]:checked").value, nwf = NWF[standard];
      var mixTxt = !m ? "" : Object.keys(m.zaehl).filter(function (x) { return m.zaehl[x]; }).map(function (x) { return m.zaehl[x] + " × " + x + " Zi. (" + nwf[x] + " m²)"; }).join(", ");
      var body = [t("Guten Tag", "Hello"), "", t("Anliegen: ", "Request: ") + anl, "",
        t("Parzelle: ", "Plot: ") + a.re.MunicipalityName + " " + a.re.Number + " (EGRID " + a.re.EGRID + ")", t("Zone: ", "Zone: ") + (a.zoneTxt || ""), t("Grundstücksfläche: ", "Plot area: ") + zahl(a.re.LandRegistryArea) + " m²",
        v ? t("Entwurf: ", "Draft: ") + v.name + ", " + v.n + " " + (v.n === 1 ? t("Geschoss", "storey") : t("Geschosse", "storeys")) + (v.dg ? " + " + (v.dach === "attika" ? "Attika" : "DG") : "") + ", GF " + zahl(v.gf) + " m² (" + Math.round(v.aus * 100) + " %)" : t("Ergebnis des Tools: keine automatische Lösung", "Tool result: no automatic solution"),
        v ? t("Wohnungsmix (", "Unit mix (") + standard + "): " + mixTxt + " – " + m.total + " " + t("Wohnungen", "apartments") : (opt.grund ? t("Begründung des Tools: ", "Reason: ") + opt.grund : ""),
        !v && aktuellBestand.length ? t("Bestand: ", "Existing: ") + aktuellBestand.map(function (x) { return (GKLAS[x.klasse] || t("Gebäude", "Building")) + ", " + zahl(x.flaeche) + " m²" + (x.geschosse ? ", " + x.geschosse + " G." : "") + (x.jahr ? ", " + x.jahr : ""); }).join("; ") : "", "",
        f.msg.value.trim() ? t("Nachricht: ", "Message: ") + f.msg.value.trim() + "\n" : "",
        t("Terminwunsch: ", "Preferred date: ") + (f.termin.value.trim() || "–"),
        "", f.name.value.trim() + " (" + f.rolle.value + ")", f.mail.value.trim() + (f.tel.value.trim() ? " · " + f.tel.value.trim() : ""), "",
        v ? t("(Potenzialstudie als PDF im Anhang)", "(Potential study PDF attached)") : ""].join("\n");
      var subj = (v ? t("Potenzialstudie ", "Potential study ") : t("Parzelle prüfen ", "Plot review ")) + a.re.MunicipalityName + " " + a.re.Number + " – " + anl;
      var knopf = f.querySelector("button[type=submit]");
      (v ? pdfErstellen(v, m, knopf) : Promise.resolve()).then(function () {
        window.location.href = "mailto:info@apb-architekten.ch?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
        f.innerHTML = '<span class="eyebrow">' + t("Fast geschafft", "Almost done") + '</span><h3>' + t("Ihr E-Mail-Programm ist geöffnet.", "Your email program is open.") + "</h3><p>" + (v ? t("Bitte hängen Sie das soeben heruntergeladene PDF an und senden Sie die E-Mail ab. Wir melden uns in der Regel innerhalb von zwei Arbeitstagen.", "Please attach the downloaded PDF and send the email.") : t("Bitte senden Sie die E-Mail ab. Wir prüfen Ihre Parzelle und melden uns in der Regel innerhalb von zwei Arbeitstagen.", "Please send the email. We usually reply within two working days.")) + '</p><button type="button" class="btn pz-dlg-ok">' + t("Schliessen", "Close") + "</button>";
        f.querySelector(".pz-dlg-ok").addEventListener("click", zu);
      });
    });
  }

  /* ---------- PDF-Bericht (jsPDF, lokal in assets/vendor/jspdf) ---------- */
  function ladeSkript(src) { return new Promise(function (res, rej) { if (window.jspdf) return res(); var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function bildDaten(url) { return fetch(url).then(function (r) { return r.blob(); }).then(function (b) { return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.readAsDataURL(b); }); }); }
  function groesse(u) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res([i.naturalWidth, i.naturalHeight]); }; i.onerror = function () { res([4, 3]); }; i.src = u; }); }
  function warte(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function pdfErstellen(v, m, knopf) {
    var alt = knopf.textContent; knopf.disabled = true; knopf.textContent = t("PDF wird erstellt …", "Creating PDF …");
    var a = aktuell, k = a.k, z = a.zone || {}, g = a.gem || {}, re = a.re, nwf = NWF[standard], bilder = {};
    var expoVorher = explo;
    return ladeSkript(ROOT + "assets/vendor/jspdf/jspdf.umd.min.js")
      .then(function () { return gwrLaden(aktuellUmg || { gebaeude: [] }); })
      .then(function () {
        bilder.axo = axoBild(v, m, { explo: false, blick: blick, hg: "#ffffff" }, 2400, 1900);
        bilder.explo = axoBild(v, m, { explo: true, blick: blick, hg: "#ffffff", eng: true }, 1800, 1800);
        return bildDaten(ROOT + "assets/img/logo-dark.png"); })
      .then(function (logo) { bilder.logo = logo; return Promise.all([groesse(bilder.axo), groesse(bilder.explo)]); })
      .then(function (gr) {
        var J = window.jspdf.jsPDF, doc = new J({ unit: "mm", format: "a4", orientation: "portrait" });
        var ERS = { "≤": "<=", "≥": ">=", "−": "-", "⅓": "1/3", "⅔": "2/3", "⅕": "1/5", "⅙": "1/6", "→": "->", "≈": "ca.", "’": "'", "…": "..." };
        var rein = function (x) { return typeof x === "string" ? x.replace(/[≤≥−⅓⅔⅕⅙→≈’…]/g, function (c) { return ERS[c]; }) : Array.isArray(x) ? x.map(rein) : x; };
        var _text = doc.text.bind(doc), _split = doc.splitTextToSize.bind(doc);
        doc.text = function (x) { var a2 = [].slice.call(arguments); a2[0] = rein(x); return _text.apply(null, a2); };
        doc.splitTextToSize = function (x, w, o2) { return _split(rein(x), w, o2); };
        var W = 210, Hs = 297, M = 16, ORANGE = [241, 93, 48], DUNKEL = [29, 28, 26], GRAU = [120, 116, 108], LINIE = [222, 218, 210];
        var datum = new Date().toLocaleDateString("de-CH", { day: "2-digit", month: "long", year: "numeric" });
        function fuss(nr) {
          doc.setDrawColor.apply(doc, LINIE); doc.setLineWidth(0.2); doc.line(M, Hs - 14, W - M, Hs - 14);
          doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor.apply(doc, GRAU);
          doc.text("apb architekten ag · Seestrasse 110a · 8610 Uster · +41 44 944 60 80 · www.apb-architekten.ch", M, Hs - 9);
        }
        function platz(y, h) { if (y + h <= Hs - 20) return y; fuss(); doc.addPage(); kopf(t("Potenzialstudie", "Potential study")); return 36; }
        function kopf(titel) {
          doc.addImage(bilder.logo, "PNG", M, 12, 46, 46 * 127 / 730);
          doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor.apply(doc, ORANGE); doc.text("///", W - M - doc.getTextWidth("/// " + titel.toUpperCase()), 17.5);
          doc.setTextColor.apply(doc, GRAU); doc.text(titel.toUpperCase(), W - M, 17.5, { align: "right" });
          doc.setFont("helvetica", "normal"); doc.text(datum, W - M, 22, { align: "right" });
        }
        function bild(u, gr2, x, y, w, hmax) { var h = w * gr2[1] / gr2[0]; if (h > hmax) { h = hmax; } doc.addImage(u, /^data:image\/jpeg/.test(u) ? "JPEG" : "PNG", x, y, w, h, undefined, "FAST"); return h; }
        function zeileKV(x, y, w, l, val) {
          doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor.apply(doc, GRAU); doc.text(String(l), x, y);
          doc.setTextColor.apply(doc, DUNKEL); var tx = doc.splitTextToSize(String(val), w * 0.58); doc.text(tx, x + w * 0.42, y);
          var h = Math.max(1, tx.length) * 3.9 + 2.2; doc.setDrawColor.apply(doc, LINIE); doc.line(x, y + h - 3.2, x + w, y + h - 3.2); return h;
        }
        function abschnitt(x, y, txt) { doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor.apply(doc, ORANGE); doc.text("///", x, y); doc.setTextColor.apply(doc, DUNKEL); doc.text(txt.toUpperCase(), x + 6, y); return y + 6; }
        function farbe(hex) { return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]; }

        // ---------- Seite 1: Titel, Axonometrie, Kennzahlen
        kopf(t("Potenzialstudie", "Potential study"));
        doc.setFont("helvetica", "bold"); doc.setFontSize(24); doc.setTextColor.apply(doc, DUNKEL);
        doc.text(re.MunicipalityName + " · " + t("Parzelle ", "Plot ") + re.Number, M, 42);
        doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor.apply(doc, GRAU);
        doc.text(doc.splitTextToSize((a.zoneTxt || "") + " · " + v.name + " · " + v.n + " " + (v.n === 1 ? t("Geschoss", "storey") : t("Geschosse", "storeys")) + (v.dg ? " + " + (v.dach === "attika" ? "Attika" : t("Dachgeschoss", "attic")) : "") + (v.limit ? " · " + t("begrenzt durch ", "limited by ") + v.limit.join(" + ") : ""), W - 2 * M), M, 49);
        var hb = bild(bilder.axo, gr[0], M, 56, W - 2 * M, 165);
        var y = 56 + hb + 8, kw = (W - 2 * M - 9) / 4;
        [[zahl(re.LandRegistryArea) + " m²", t("Grundstücksfläche", "Plot area")], [zahl(v.gf) + " m²", t("Geschossfläche", "Floor area")], [String(m.total), v.bestandN ? t("neue Wohnungen", "new apartments") : t("Wohnungen", "Apartments")], [Math.round(v.aus * 100) + " %", t("der zulässigen Ausnützung", "of permitted density")]].forEach(function (kz, i) {
          var x = M + i * (kw + 3);
          doc.setFillColor(246, 244, 240); doc.rect(x, y, kw, 22, "F");
          doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.setTextColor.apply(doc, DUNKEL); doc.text(kz[0], x + 4, y + 10);
          doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor.apply(doc, GRAU); doc.text(doc.splitTextToSize(kz[1], kw - 8), x + 4, y + 16);
        });
        y += 28;
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); var hk = doc.splitTextToSize(t("Das Werkzeug rechnet mit festen, offengelegten Regeln (keine KI-Schätzung): amtliche Daten (amtliche Vermessung, ÖREB-Kataster Kanton Zürich) live abgefragt, Zonenwerte aus der Bau- und Zonenordnung der Gemeinde, dazu klar markierte Annahmen (Rechenweg auf Seite 3). Volumen, Flächen und Wohnungsmix sind schematisch. Die Studie ersetzt weder die Prüfung durch die Architektin oder den Architekten noch eine Vorabklärung beim Bauamt.", "Fixed, disclosed rules (no AI estimate). Not a substitute for an architect's review or a preliminary enquiry."), W - 2 * M - 10);
        doc.setFillColor(253, 240, 234); doc.rect(M, y, W - 2 * M, hk.length * 3.8 + 12, "F"); doc.setFillColor.apply(doc, ORANGE); doc.rect(M, y, 1.2, hk.length * 3.8 + 12, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor.apply(doc, DUNKEL); doc.text(t("Ersteinschätzung – keine Bewilligungsprüfung", "Initial assessment – not a permit review"), M + 5, y + 6);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(70, 66, 60); doc.text(hk, M + 5, y + 11);
        fuss();

        // ---------- Seite 2: Explosionsaxo, Mix, Baurecht, ÖREB, Volumen
        doc.addPage(); kopf(t("Potenzialstudie", "Potential study"));
        var L = M, B = (W - 2 * M - 8) / 2, Rx = M + B + 8, yl = 36, yr = 36;
        yl = abschnitt(L, yl, t("Baurecht", "Zoning"));
        [[t("Zone", "Zone"), a.zoneTxt || "–"], [t("Dichte", "Density"), k.dichte || "–"], [t("Geschosse", "Storeys"), z.vg ? z.vg + " VG" + (z.dg != null ? " + " + z.dg + " DG" : "") + (z.attika ? " / Attika" : "") : t("frei im Rahmen der Höhen", "free within height limits")],
         [t("Fassadenhöhe", "Facade height"), z.fh ? zahl(z.fh, 1) + " m" : (z.gh ? zahl(z.gh, 1) + " m (" + t("Gebäudehöhe", "building height") + ")" : "–")], [t("Gebäudelänge", "Building length"), z.laenge ? "max. " + z.laenge + " m" : "–"],
         [t("Grenzabstand", "Boundary distance"), (z.ga_k ? zahl(z.ga_k, 1) + " m" : "–") + (z.ga_g ? " / " + t("gross ", "large ") + zahl(z.ga_g, 1) + " m" : "")], [t("Geschossfläche max.", "Max. floor area"), k.gf ? "ca. " + zahl(k.gf) + " m²" : "–"],
         [t("Zulässiges Baufeld", "Permitted envelope"), aktuellR ? "ca. " + zahl(aktuellR.flaeche) + " m²" : "–"], [t("Grundlage", "Basis"), "BZO " + (g.name || "") + ((z.artikel || g.artikel) ? ", " + (z.artikel || g.artikel) : "") + " · " + (g.stand || "")]].forEach(function (r) { yl += zeileKV(L, yl, B, r[0], r[1]); });
        yl += 4; yl = abschnitt(L, yl, t("ÖREB-Kataster", "PLR cadastre"));
        var AMP = { gruen: [108, 192, 139], gelb: [226, 176, 74], rot: [229, 72, 77], info: [143, 183, 214] };
        a.eintraege.slice(0, 9).forEach(function (e) {
          doc.setFillColor.apply(doc, AMP[e.farbe] || AMP.info); doc.circle(L + 1.3, yl - 1.1, 1.1, "F");
          doc.setFont("helvetica", "normal"); doc.setFontSize(8.3); doc.setTextColor.apply(doc, DUNKEL);
          var tx = doc.splitTextToSize(e.legende, B - 6); doc.text(tx, L + 5, yl);
          var th = doc.splitTextToSize(e.thema, B - 6);
          doc.setFontSize(7); doc.setTextColor.apply(doc, GRAU); doc.text(th, L + 5, yl + tx.length * 3.6);
          yl += tx.length * 3.6 + th.length * 3.0 + 3.2;
        });
        doc.setFontSize(7); doc.setTextColor.apply(doc, GRAU); doc.text(a.nicht + t(" weitere Themen nicht betroffen.", " further topics not affected."), L, yl); yl += 8;
        yl = abschnitt(L, yl, t("Volumen", "Massing"));
        [[t("Typologie", "Typology"), v.name], [t("Geschosse", "Storeys"), v.n + (v.dg ? " + " + (v.dach === "attika" ? "Attika" : "DG") : "")], [t("Dachform", "Roof"), { attika: t("Flachdach mit Attika", "Flat roof with attic"), flach: t("Flachdach", "Flat roof"), sattel: t("Satteldach", "Pitched roof"), walm: t("Walmdach", "Hipped roof") }[v.dach] + (v.lukarnen ? t(", Lukarnen", ", dormers") : "")],
         [t("Geschossfläche", "Floor area"), zahl(v.gf) + " m² (" + Math.round(v.aus * 100) + " %)"]].concat(v.bestandN ? [[t("Bestand", "Existing"), v.bestandN + " " + t("Geschosse bleiben, neu ca. ", "storeys kept, new approx. ") + zahl(v.neuGF) + " m²"]] : [[t("Bewertung Setzung", "Siting score"), v.score + " / 100"]].concat(v.ersatz ? [[t("Bestand", "Existing"), t("Abbruch, Ersatzneubau", "demolition, replacement")]] : [])).forEach(function (r) { yl += zeileKV(L, yl, B, r[0], r[1]); });

        var he = bild(bilder.explo, gr[1], Rx, yr - 4, B, 120); yr += he + 2;
        doc.setFontSize(7); doc.setTextColor.apply(doc, GRAU); doc.text(t("Explosionsaxonometrie – Wohnungen pro Geschoss", "Exploded axonometric – apartments per floor"), Rx, yr); yr += 8;
        yr = abschnitt(Rx, yr, t("Wohnungsmix", "Unit mix") + " · " + t("Ausbaustandard ", "standard ") + standard);
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.5); doc.setTextColor.apply(doc, GRAU);
        doc.text(t("Typ", "Type"), Rx, yr); doc.text(t("Anzahl", "No."), Rx + B * 0.45, yr, { align: "right" }); doc.text("Ø NWF", Rx + B * 0.7, yr, { align: "right" }); doc.text("Total", Rx + B, yr, { align: "right" }); yr += 2;
        doc.setDrawColor.apply(doc, LINIE); doc.line(Rx, yr, Rx + B, yr); yr += 5;
        Object.keys(m.zaehl).filter(function (x) { return m.zaehl[x]; }).forEach(function (x) {
          doc.setFillColor.apply(doc, farbe(PRAES_FARBE[x])); doc.rect(Rx, yr - 2.8, 3.2, 3.2, "F");
          doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor.apply(doc, DUNKEL);
          doc.text(x + " Zi.", Rx + 5, yr); doc.text(String(m.zaehl[x]), Rx + B * 0.45, yr, { align: "right" }); doc.text(nwf[x] + " m²", Rx + B * 0.7, yr, { align: "right" }); doc.text(zahl(m.zaehl[x] * nwf[x]) + " m²", Rx + B, yr, { align: "right" });
          yr += 2; doc.line(Rx, yr, Rx + B, yr); yr += 5;
        });
        doc.setFont("helvetica", "bold"); doc.text("Total", Rx, yr); doc.text(String(m.total), Rx + B * 0.45, yr, { align: "right" }); doc.text(zahl(m.nwf) + " m²", Rx + B, yr, { align: "right" }); yr += 6;
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor.apply(doc, GRAU);
        doc.text(doc.splitTextToSize("NWF/GF " + Math.round(m.nwf / v.gf * 100) + " % · " + t("Wohnungen durchgesteckt (Wohnen Süd, Schlafen Nord). Flächen nach Ausbaustandard, Mindestwerte gemäss WBS (BWO).", "Through-units; areas by standard, minima per WBS (BWO)."), B), Rx, yr); yr += 12;
        yr = abschnitt(Rx, yr, v.bestandN ? t("Aufstockung – zu klären", "Extension – to be clarified") : t("Setzung", "Siting"));
        var gr2 = v.bestandN ? [[!!v.abstandOk, v.abstandOk ? t("Bestand hält die heutigen Grenzabstände ein", "Existing building meets today's distances") : t("Bestand im Grenzabstand: Bestandesgarantie § 357 PBG", "Within boundary distance: § 357 PBG")], [false, t("Tragwerk und Fundation für Zusatzlast prüfen", "Check structure for extra load")], [false, t("Erschliessung: Treppenhaus verlängern, Lift (hindernisfrei)", "Access: extend stair, lift")], [false, t("Brandschutz und Erdbebensicherheit des Bestands", "Fire safety and seismic safety")]] : [[v.strasse > 0.7, t("Adresse zur Strasse, Vorplatz und Zugang", "Address to the street, forecourt and access")], [v.nord > 0.55, t("Volumen im Norden, Aussenraum im Süden", "Building to the north, garden to the south")], [v.ow > 0.7, t("Hauptfassaden nach Süden", "Main facades facing south")], [v.rand > 0.5, t("Luft zu den Nachbarn über den Mindestabstand", "Space to neighbours beyond minimum")]];
        gr2.forEach(function (x) { doc.setFontSize(8.3); doc.setTextColor.apply(doc, x[0] ? [70, 140, 95] : [190, 140, 40]); doc.text(x[0] ? "+" : "–", Rx, yr); doc.setTextColor.apply(doc, DUNKEL); doc.text(doc.splitTextToSize(x[1], B - 5), Rx + 4, yr); yr += 5; });
        fuss();

        // ---------- Seite 3: Rechenweg, Annahmen, Quellen
        doc.addPage(); kopf(t("Potenzialstudie", "Potential study"));
        var y3 = abschnitt(M, 36, t("Rechenweg und Annahmen", "Calculation and assumptions"));
        var QF = { amt: [[108, 192, 139], t("amtlich", "official")], bzo: [[143, 183, 214], t("BZO-Tabelle", "BZO table")], calc: [[200, 196, 188], t("berechnet", "calculated")], ann: [[226, 176, 74], t("Annahme", "assumption")] };
        var lx = M; ["amt", "bzo", "calc", "ann"].forEach(function (q) { doc.setFillColor.apply(doc, QF[q][0]); doc.rect(lx, y3 - 2.6, 3, 3, "F"); doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor.apply(doc, GRAU); doc.text(QF[q][1], lx + 4.5, y3); lx += doc.getTextWidth(QF[q][1]) + 12; }); y3 += 7;
        rechenweg(a, k, v).forEach(function (r) {
          doc.setFont("helvetica", "normal"); doc.setFontSize(8.3); var lab = doc.splitTextToSize(r[0], 41), wert = doc.splitTextToSize(r[1], 60); doc.setFontSize(7.2); var notiz = doc.splitTextToSize(r[3], 70), h = Math.max(lab.length * 3.8, wert.length * 3.8, notiz.length * 3.3) + 3;   // umbrechen in der Grösse, in der gezeichnet wird
          y3 = platz(y3, h);
          doc.setFillColor.apply(doc, QF[r[2]][0]); doc.rect(M, y3 - 2.6, 3, 3, "F");
          doc.setFont("helvetica", "normal"); doc.setFontSize(8.3); doc.setTextColor.apply(doc, GRAU); doc.text(lab, M + 5, y3);
          doc.setTextColor.apply(doc, DUNKEL); doc.text(wert, M + 48, y3);
          doc.setFontSize(7.2); doc.setTextColor.apply(doc, GRAU); doc.text(notiz, M + 112, y3);
          y3 += h; doc.setDrawColor.apply(doc, LINIE); doc.line(M, y3 - 2.4, W - M, y3 - 2.4); y3 += 1.5;
        });
        y3 += 4; y3 = abschnitt(M, y3, t("Nicht berücksichtigt", "Not considered"));
        (a.gel ? [t("Gelände (amtlich, swissALTI3D): ", "Terrain (official, swissALTI3D): ") + zahl(a.gel.min, 1) + "–" + zahl(a.gel.max, 1) + t(" m ü. M., ca. ", " m a.s.l., approx. ") + zahl(a.gel.gef, 0) + t(" % mittleres Gefälle", " % mean slope") + (a.gel.gef >= 10 ? t(" – Hanglage: Höhen ab massgebendem Terrain (§ 5 ABV), im Tool eben gerechnet", " – sloping site, tool assumes flat ground") : "")] : []).concat(a.zone && !z.ga_k && !z.ga_g && !/§ 270|kantonale[rn]? Mindestabstand/.test(z.hinweis || "") ? [t("Grenzabstand für diese Zone nicht erfasst: Baufeld mit dem kantonalen Mindestabstand 3.5 m gerechnet (§ 270 Abs. 1 PBG) – Werte eher zu gross", "Boundary distance not recorded: computed with 3.5 m minimum – results tend to be too large")] : []).concat(NICHT_BERUECKSICHTIGT).forEach(function (x) { doc.setFont("helvetica", "normal"); doc.setFontSize(8.2); doc.setTextColor.apply(doc, DUNKEL); var tx = doc.splitTextToSize("– " + x, W - 2 * M); y3 = platz(y3, tx.length * 3.8); doc.text(tx, M, y3); y3 += tx.length * 3.8 + 1; });
        y3 += 5; y3 = abschnitt(M, y3, t("Quellen", "Sources"));
        [t("Amtliche Vermessung: geodienste.ch (AV-WFS), swisstopo / geo.admin.ch – live abgefragt", "Official survey: geodienste.ch, swisstopo – live"),
         t("ÖREB-Kataster Kanton Zürich: maps.zh.ch/oereb – Auszug vom ", "PLR cadastre Canton of Zurich – extract of ") + (a.datum ? new Date(a.datum).toLocaleDateString("de-CH") : "") + " (" + t("offizieller Auszug: ", "official extract: ") + a.pdf + ")",
         t("Bau- und Zonenordnung: ", "Building code: ") + (g.name || "") + ", " + (z.artikel || g.artikel || "") + " – " + (g.stand || "") + " – " + (g.quelle || "") + (rsText(g, z.rev) ? " – " + rsText(g, z.rev) : ""),
         t("Planungs- und Baugesetz (PBG, LS 700.1, Stand 1.1.2026) und Allgemeine Bauverordnung (ABV, LS 700.2, Stand 1.1.2025), Kanton Zürich: zhlex.zh.ch", "Planning and Building Act (PBG, LS 700.1) and General Building Ordinance (ABV, LS 700.2), Canton of Zurich"),
         t("Gebäude- und Wohnungsregister (GWR, BFS) für Höhen der Nachbarbauten; swissALTI3D / swissBUILDINGS3D (swisstopo)", "Federal building register; swisstopo 3D data"),
         t("Wohnungsflächen: Wohnungs-Bewertungs-System WBS 2015, Bundesamt für Wohnungswesen (Mindestwerte)", "Unit sizes: WBS 2015, Federal Office for Housing")].forEach(function (x) {
          doc.setFontSize(7.8); doc.setTextColor(70, 66, 60); var tx = doc.splitTextToSize(x, W - 2 * M); y3 = platz(y3, tx.length * 3.6); doc.text(tx, M, y3); y3 += tx.length * 3.6 + 1.5; });
        fuss();
        // ---------- Hebel: was das Baurecht zusätzlich erlaubt
        if (aktuellHebel && aktuellHebel.length) {
          doc.addPage(); kopf(t("Potenzialstudie", "Potential study"));
          var y4 = abschnitt(M, 36, t("Hebel: was das Baurecht zusätzlich erlaubt", "Levers: what the law additionally allows"));
          var STF = { drin: [[70, 140, 95], t("eingerechnet", "included")], ja: [[241, 93, 48], t("anwendbar", "applicable")], bed: [[190, 140, 40], t("mit Voraussetzung", "conditional")], nein: [[160, 156, 148], t("hier nicht", "not here")] };
          aktuellHebel.forEach(function (x) {
            doc.setFont("helvetica", "normal"); doc.setFontSize(7.6); var tx = doc.splitTextToSize(x.text, W - 2 * M - 40); doc.setFontSize(7); var rx = doc.splitTextToSize(x.recht, W - 2 * M - 40);
            doc.setFont("helvetica", "bold"); doc.setFontSize(8.6); var tt = doc.splitTextToSize(x.titel, W - 2 * M - 40 - doc.getTextWidth(x.wirkung || "") - 6), h = 5 + (tt.length - 1) * 3.8 + tx.length * 3.4 + rx.length * 3.1 + 3;
            y4 = platz(y4, h);
            doc.setFont("helvetica", "bold"); doc.setFontSize(7.5); doc.setTextColor.apply(doc, STF[x.st][0]); doc.text(STF[x.st][1], M, y4);
            doc.setFontSize(8.6); doc.setTextColor.apply(doc, DUNKEL); doc.text(tt, M + 40, y4); var yt = y4 + (tt.length - 1) * 3.8;
            doc.setFont("helvetica", "normal"); doc.text(x.wirkung, W - M, y4, { align: "right" });
            doc.setFontSize(7.6); doc.setTextColor(70, 66, 60); doc.text(tx, M + 40, yt + 4.2);
            doc.setFontSize(7); doc.setTextColor.apply(doc, GRAU); doc.text(rx, M + 40, yt + 4.2 + tx.length * 3.4);
            y4 += h; doc.setDrawColor.apply(doc, LINIE); doc.line(M, y4 - 2.6, W - M, y4 - 2.6); y4 += 1.5;
          });
          fuss();
        }
        var nS = doc.getNumberOfPages();
        for (var ps = 1; ps <= nS; ps++) { doc.setPage(ps); doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor.apply(doc, GRAU); doc.text(ps + " / " + nS, W - M, Hs - 9, { align: "right" }); }
        doc.save("apb-Potenzialstudie-" + (re.MunicipalityName + "-" + re.Number).replace(/[^\w-]+/g, "-") + ".pdf");
      })
      .catch(function (e) { if (window.console) console.error(e); alert(t("Das PDF konnte nicht erstellt werden.", "The PDF could not be created.")); })
      .then(function () { knopf.disabled = false; knopf.textContent = alt; });
  }

  /* ---------- Entwerfen: Volumen weiterbearbeiten ---------- */
  function editor(v, a, k) {
    var box = root.querySelector(".pz-edit"), z = a.zone || {}, R = aktuellR, sel = 0;
    function pruefen() {
      v.fest = true; bewerten(v, a, k, R);
      var hoeheOk = !k.hoehe || v.n * GH <= k.hoehe + 0.01, laengeOk = v.teile.every(function (p) { return Math.max(p.L, p.T) <= (z.laenge || 999) + 0.01; });
      var abstOk = v.teile.every(function (p, i) { return v.teile.every(function (q, j) { return i >= j || abstandTeile(p, q) === 0 || abstandTeile(p, q) >= 2 * (z.ga_k || 3.5) || anliegend(p, q); }); });
      var chk = [[v.teile.every(R.passt), t("Im zulässigen Baufeld (Grenzabstände, Vorzone, Baulinien)", "Within the permitted envelope")],
        [v.aus <= 1.001, t("Ausnützung ", "Density ") + Math.round(v.aus * 100) + " % " + t("der zulässigen", "of permitted")],
        [hoeheOk, t("Höhe ", "Height ") + zahl(v.n * GH, 1) + " m" + (k.hoehe ? " (max. " + zahl(k.hoehe, 1) + " m)" : "")],
        [laengeOk, t("Gebäudelänge ", "Building length ") + zahl(Math.max.apply(null, v.teile.map(function (p) { return Math.max(p.L, p.T); })), 1) + " m" + (z.laenge ? " (max. " + z.laenge + " m)" : "")],
        [abstOk, t("Abstände zwischen den Baukörpern", "Distances between volumes")]];
      box.querySelector(".pz-chk").innerHTML = chk.map(function (c) { return '<li class="' + (c[0] ? "" : "m") + '">' + esc(c[1]) + "</li>"; }).join("");
      rwAktualisieren(v);
      box.querySelector(".pz-edit-kz").textContent = "GF " + zahl(v.gf) + " m² · " + v.n + " " + (v.n === 1 ? t("Geschoss", "storey") : t("Geschosse", "storeys")) + " · Score " + v.score;
      zeigeVolumen(v, null);
    }
    function anliegend(p, q) { return abstandTeile(p, q) < 0.6; }
    // Jede Änderung muss baurechtlich zulässig bleiben – sonst wird sie zurückgenommen (mit Begründung)
    function zulaessig() {
      v.fest = true; bewerten(v, a, k, R);
      if (!v.teile.every(R.passt)) return t("Baufeldgrenze erreicht (Grenzabstand, Vorzone oder Baulinie).", "Envelope limit reached.");
      if (k.hoehe && v.n * GH > k.hoehe + 0.01) return t("Maximale Höhe der Zone erreicht.", "Maximum height reached.");
      if (!v.teile.every(function (p) { return Math.max(p.L, p.T) <= (z.laenge || 999) + 0.01; })) return t("Maximale Gebäudelänge der Zone erreicht.", "Maximum building length reached.");
      if (!v.teile.every(function (p, i) { return v.teile.every(function (q, j) { var d = abstandTeile(p, q); return i >= j || anliegend(p, q) || d >= 2 * (z.ga_k || 3.5); }); })) return t("Gebäudeabstand zwischen den Baukörpern zu klein.", "Distance between volumes too small.");
      if (v.aus > 1.001) return t("Ausnützung erschöpft.", "Permitted density used up.");
      return "";
    }
    function zulaessigGrund(e, x) {                    // Grund, weshalb der Zielwert nicht zulässig ist
      var alt = JSON.stringify({ t: v.teile, n: v.n }), p = v.teile[sel];
      if (e === "L") p.L = x; else if (e === "T") p.T = x; else p.ang = x * Math.PI / 180;
      var g = zulaessig(); var o = JSON.parse(alt); v.teile = o.t; v.n = o.n; bewerten(v, a, k, R); return g;
    }
    function aendern(fn) {
      var alt = JSON.stringify({ t: v.teile, n: v.n }), hinweis = box.querySelector(".pz-edit-hinweis");
      fn();
      var grund = zulaessig();
      if (grund && /Ausnützung|density/.test(grund)) { while (v.n > 1 && zulaessig() && /Ausnützung|density/.test(zulaessig())) v.n--; grund = zulaessig(); if (!grund) grund = "ok-n"; }
      if (grund && grund !== "ok-n") { var o = JSON.parse(alt); v.teile = o.t; v.n = o.n; bewerten(v, a, k, R); hinweis.textContent = grund; hinweis.hidden = false; }
      else { hinweis.textContent = grund === "ok-n" ? t("Geschosse automatisch reduziert, damit die Ausnützung eingehalten ist.", "Storeys reduced automatically to respect density.") : ""; hinweis.hidden = grund !== "ok-n"; }
      sync(); pruefen();
    }
    function sync() {
      var p = v.teile[sel];
      box.querySelector("[data-e=L]").value = Math.round(p.L); box.querySelector("[data-e=L] + b").textContent = Math.round(p.L) + " m";
      box.querySelector("[data-e=T]").value = Math.round(p.T); box.querySelector("[data-e=T] + b").textContent = Math.round(p.T) + " m";
      box.querySelector("[data-e=n]").value = v.n; box.querySelector("[data-e=n] + b").textContent = v.n;
      box.querySelector("[data-e=ang]").value = Math.round(p.ang * 180 / Math.PI); box.querySelector("[data-e=ang] + b").textContent = Math.round(p.ang * 180 / Math.PI) + "°";
    }
    var teilSel = v.teile.length > 1 ? '<label class="pz-f"><span>' + t("Baukörper", "Volume") + '</span><select class="pz-teil">' + v.teile.map(function (p, i) { return '<option value="' + i + '">' + (i + 1) + "</option>"; }).join("") + "</select></label>" : "";
    var luk = v.dach === "sattel" && (z.dg || 0) ? '<label class="pz-chkbox"><input type="checkbox" class="pz-luk"' + (v.lukarnen ? " checked" : "") + "> " + t("Lukarnen (Südseite, max. 1/3 Fassadenlänge)", "Dormers (south, max. 1/3 of facade)") + "</label>" : "";
    box.innerHTML = '<div class="pz-sek"><h4>' + t("3 · Entwerfen", "3 · Design") + '</h4><p class="muted small">' + t("Volumen weiterentwickeln – nur baurechtlich zulässige Änderungen werden übernommen.", "Refine the massing – only permissible changes are accepted.") + "</p>" + teilSel +
      '<div class="pz-regler">' +
      '<label><span>' + t("Länge", "Length") + '</span><input type="range" data-e="L" min="8" max="' + Math.max(20, (z.laenge || 40) + 10) + '" step="1"><b></b></label>' +
      '<label><span>' + t("Tiefe", "Depth") + '</span><input type="range" data-e="T" min="8" max="24" step="1"><b></b></label>' +
      '<label><span>' + t("Geschosse", "Storeys") + '</span><input type="range" data-e="n" min="1" max="' + v.nMax + '" step="1"><b></b></label>' +
      '<label><span>' + t("Drehung", "Rotation") + '</span><input type="range" data-e="ang" min="-180" max="180" step="5"><b></b></label></div>' +
      '<div class="pz-move" role="group" aria-label="' + t("Verschieben", "Move") + '"><button type="button" data-m="0,1">↑ N</button><button type="button" data-m="-1,0">← W</button><button type="button" data-m="1,0">O →</button><button type="button" data-m="0,-1">S ↓</button></div>' +
      '<label class="pz-f"><span>' + t("Dachform", "Roof form") + '</span><select class="pz-dach2"><option value="attika">' + t("Flachdach + Attika", "Flat roof + attic") + '</option><option value="flach">' + t("Flachdach", "Flat roof") + '</option><option value="sattel">' + t("Satteldach", "Pitched roof") + '</option><option value="walm">' + t("Walmdach", "Hipped roof") + "</option></select></label>" + luk +
      '<p class="pz-hint warn pz-edit-hinweis" role="status" hidden></p><p class="pz-edit-kz"></p><ul class="pz-gruende pz-chk"></ul><button type="button" class="btn pz-go2">' + t("Weiter → Wohnungsmix", "Next → unit mix") + '<span class="arr"></span></button></div>';
    box.hidden = false;
    box.querySelector(".pz-dach2").value = v.dach;
    sync(); pruefen();
    Array.prototype.forEach.call(box.querySelectorAll("input[type=range]"), function (inp) {
      inp.addEventListener("input", function () {
        var e = inp.dataset.e, p = v.teile[sel], ziel = +inp.value;
        function setze(x) { if (e === "L") p.L = x; else if (e === "T") p.T = x; else if (e === "n") v.n = x; else p.ang = x * Math.PI / 180; }
        function lies() { return e === "L" ? p.L : e === "T" ? p.T : e === "n" ? v.n : Math.round(p.ang * 180 / Math.PI); }
        // schrittweise bis zum Ziel bzw. bis zur letzten zulässigen Stellung (Länge/Tiefe/Geschosse/Drehung)
        var start = lies(), schritt = e === "ang" ? 5 : 1, dir = ziel > start ? 1 : -1, letzteOk = start;
        if (e === "n") { aendern(function () { setze(ziel); }); return; }
        for (var x = start + dir * schritt; dir > 0 ? x <= ziel : x >= ziel; x += dir * schritt) {
          var alt = JSON.stringify({ t: v.teile, n: v.n }); setze(x);
          if (zulaessig()) { var o = JSON.parse(alt); v.teile = o.t; v.n = o.n; p = v.teile[sel]; break; }
          letzteOk = x;
        }
        aendern(function () { setze(letzteOk); });
        if (letzteOk !== ziel) { var h = box.querySelector(".pz-edit-hinweis"); h.textContent = t("Bis zur Grenze angepasst: ", "Adjusted up to the limit: ") + (zulaessigGrund(e, ziel) || ""); h.hidden = false; }
      });
    });
    Array.prototype.forEach.call(box.querySelectorAll(".pz-move button"), function (b) { b.addEventListener("click", function () { var d = b.dataset.m.split(","); aendern(function () { var p = v.teile[sel]; p.c = [p.c[0] + d[0] * 1, p.c[1] + d[1] * 1]; }); }); });
    var ts = box.querySelector(".pz-teil"); if (ts) ts.addEventListener("change", function () { sel = +ts.value; sync(); });
    box.querySelector(".pz-dach2").addEventListener("change", function (e) { v.dach = e.target.value; editor(v, a, k); });
    var lk = box.querySelector(".pz-luk"); if (lk) lk.addEventListener("change", function () { v.lukarnen = lk.checked; pruefen(); });
    box.querySelector(".pz-go2").addEventListener("click", function () { renderMix(v); root.querySelector(".pz-mix").scrollIntoView({ behavior: "smooth", block: "start" }); });
  }

  /* ---------- Hebel: was das Baurecht zusätzlich erlaubt (je Parzelle geprüft, mit Rechtsgrundlage) ---------- */
  // Status: drin = im Volumen eingerechnet · ja = auf dieser Parzelle anwendbar (Wirkung berechnet) · bed = mit Voraussetzung · nein = hier nicht anwendbar
  function hebelListe(a, k, R, umg, vs) {
    var z = a.zone || {}, g = a.gem || {}, A = a.re.LandRegistryArea, neu = ivhb(g, z), H = [], gf = k.gf || 0, art = function (x) { return x ? "BZO " + g.name + " " + x : ""; };
    function h(st, titel, wirkung, text, recht) { H.push({ st: st, titel: titel, wirkung: wirkung, text: text, recht: recht }); }
    if (!gf || k.keinWohnen) return H;
    var gMax = Math.max.apply(null, (vs || []).map(function (v) { return v.gf; }).concat([0]));
    // 1 Dach/Attika anrechnungsfrei
    if (k.dgPlus) h("drin", t("Dach-/Attikageschoss anrechnungsfrei", "Attic storey not counted"), "+ " + zahl(k.dgPlus) + " m²", t("Über voll ausgenützten Vollgeschossen zählt das Dach- bzw. Attikageschoss bis ", "Up to ") + zahl(dgFrei(z, k)) + t(" m² je Geschoss nicht an die Ausnützung. Darum bemisst das Tool die Grundfläche so, dass alle zulässigen Vollgeschosse gebaut werden.", " m² per storey does not count."), "§ 255 Abs. 3 PBG; VB.2020.00319");
    else if (z.bmz && (z.attika || z.dg || z.fh_attika)) h("nein", t("Dach/Attika anrechnungsfrei", "Attic not counted"), "–", t("Bei der Baumassenziffer zählt das ganze oberirdische Volumen, auch Dach und Attika.", "With a volume ratio all above-ground volume counts."), "§ 258 PBG");
    // 2 Untergeschoss am Hang
    if (k.ugFrei && z.ug) h("bed", t("Wohnen im Untergeschoss am Hang", "Living space in the basement on slopes"), t("bis ", "up to ") + zahl(k.ugFrei) + " m²", t("Ein anrechenbares Untergeschoss ist zulässig. Wohnflächen darin zählen bis zur gleichen Schwelle nicht an die Ausnützung. Voraussetzung: Hanglage, der Boden über dem UG ragt im Mittel höchstens 2.5 m und nirgends mehr als 3 m über die Fassadenlinie. ", "One chargeable basement storey is permitted; requires a sloping site. ") + (feld(a, "ug_wohnen") || ""), "§ 255 Abs. 3, § 275 Abs. 3, § 293 PBG" + (z.artikel ? "; " + art(z.artikel || g.artikel) : ""));
    // 3 Verglaste Vorbauten
    if (z.bmz) { if (neu) h("bed", t("Verglaste Balkone und Wintergärten", "Glazed balconies and winter gardens"), "+ " + zahl(0.2 * z.bmz * A) + " m³", t("Unbeheizte verglaste Balkone, Loggien, Wintergärten und Windfänge, die dem Energiesparen dienen, erhalten eine zusätzliche Baumassenziffer von 20 % der Grundziffer.", "Additional volume ratio of 20 % for unheated glazed balconies."), "§ 13 Abs. 2 ABV"); }
    else h("bed", t("Verglaste Balkone und Wintergärten", "Glazed balconies and winter gardens"), "+ " + zahl((neu ? 0.2 : 0.1) * gf) + " m²", t("Unbeheizte verglaste Balkone, Veranden, Loggien, Wintergärten und Windfänge, die dem Energiesparen dienen, sind bis ", "Unheated glazed balconies etc. do not count up to ") + (neu ? "20" : "10") + t(" % der anrechenbaren Geschossfläche nicht anrechenbar – zusätzliche, nutzbare Fläche ausserhalb der Ausnützung.", " % of the chargeable floor area."), neu ? "§ 10 lit. c ABV" : t("§ 10 lit. c ABV (Fassung vor der Harmonisierung, 10 %)", "§ 10 lit. c ABV (old version)"));
    // 4 Gemeinschaftsraum
    if (!z.bmz && k.whg >= 4) h("ja", t("Gemeinschaftsraum", "Common room"), "+ " + zahl(Math.max(20, 0.02 * gf)) + " m²", t("Gemeinschafts- und Mehrzweckräume in Mehrfamilienhäusern ab 20 m², bis 2 % der anrechenbaren Geschossfläche, zählen nicht an die Ausnützung.", "Common rooms from 20 m² up to 2 % do not count."), "§ 10 lit. a ABV");
    // 5 Arealüberbauung
    var aMin = feld(a, "areal_min"), aZ = feld(a, "areal_zonen"), aOk = !aZ || aZ.indexOf(a.zoneKey) >= 0;
    if (aMin && aOk) {
      var w = [], rel = feld(a, "areal_bonus_rel"), abs = feld(a, "areal_bonus_abs"), vgp = feld(a, "areal_vg_plus"), fhp = feld(a, "areal_fh_plus"), lp = feld(a, "areal_laenge");
      if (rel) w.push("+ " + zahl(rel * gf) + " m² (" + t("Ziffer +", "ratio +") + Math.round(rel * 100) + " %)");
      if (abs && z.bmz) w.push("+ " + zahl(abs * A) + " m³ (BMZ +" + abs + ")");
      var avg = feld(a, "areal_vg"), afh = feld(a, "areal_fh");
      if (vgp) w.push("+" + vgp + " VG" + (fhp ? ", FH +" + zahl(fhp, 1) + " m" : ""));
      else if (fhp) w.push("FH +" + zahl(fhp, 1) + " m");
      if (avg) w.push(avg + " VG" + (afh ? ", FH " + zahl(afh, 1) + " m" : ""));
      if (feld(a, "areal_vg_frei")) w.push(t("Geschosszahl frei", "storeys free"));
      if (lp) w.push(t("Länge ", "length ") + (lp === "frei" ? t("frei", "free") : lp === "x2" ? t("doppelt", "doubled") : /^\+/.test(lp) ? lp + " m" : lp + " m"));
      var vA = (vs || []).filter(function (v) { return v.areal; })[0];
      h(A >= aMin ? "bed" : "nein", t("Arealüberbauung", "Special development (Arealüberbauung)"), (vA ? t("als Variante gerechnet: ", "computed as variant: ") + zahl(vA.gf) + " m² · " : "") + (w.join(" · ") || "–"), (A >= aMin ? t("Die Parzelle erreicht die Mindestfläche von ", "The plot reaches the minimum of ") + zahl(aMin) + t(" m². Voraussetzung: besonders gute Gestaltung und Ausrüstung (Ortsbild, kubische Gliederung, Umgebung, Wohnlichkeit). Abstände gegenüber Nachbargrundstücken, Strassen, Wald und Gewässern bleiben.", " m². Requires particularly good design.") : t("Mindestfläche ", "Minimum area ") + zahl(aMin) + t(" m² – es fehlen ", " m² – missing ") + zahl(aMin - A) + t(" m². Möglich mit Nachbarparzellen zusammen.", " m²; possible together with neighbouring plots.")), "§§ 69–73 PBG; " + art(feld(a, "areal_artikel") || "") + (g.areal ? " (" + g.areal + ")" : ""));
    } else if (g.areal) h(A >= 2500 ? "bed" : "nein", t("Arealüberbauung", "Special development"), "–", g.areal, "§§ 69–73 PBG");
    // 6 Gewerbe
    var gb = feld(a, "gewerbe_bonus_rel") || z.az_bonus;
    if (z.gewerbe && gb) h("bed", t("Gewerbebonus", "Commercial bonus"), "+ " + zahl(gb * gf) + " m²", t("Die Ausnützung erhöht sich, wenn die Mehrfläche dauernd gewerblich genutzt wird. ", "Bonus if the extra area is used commercially. ") + (g.gewerbe_bonus || ""), art(feld(a, "gewerbe_artikel") || "Gewerbeerleichterung"));
    // 7 Abstand je weggelassenes Vollgeschoss
    var red = feld(a, "abstand_red_vg") || feld(a, "abstand_red_3m");
    if (red) { var vr = (vs || []).filter(function (v) { return v.red; })[0]; h(vr ? "drin" : "ja", t("Kleinerer Grenzabstand bei weniger Geschossen", "Smaller distance with fewer storeys"), vr ? zahl(vr.gf) + " m² " + t("statt ", "instead of ") + zahl(Math.max.apply(null, vs.filter(function (v) { return !v.red; }).map(function (v) { return v.gf; }).concat([0]))) + " m²" : "−" + zahl(red, 1) + " m " + t("je Geschoss", "per storey"), t("Der Grenzabstand darf je weggelassenes Vollgeschoss", "The distance may be reduced per omitted storey") + (feld(a, "abstand_red_3m") ? t(" (bzw. je 3 m weniger Höhe)", " (per 3 m less height)") : "") + t(" um ", " by ") + zahl(red, 1) + t(" m kleiner sein, höchstens bis zum kantonalen Minimum von 3.5 m. ", " m, down to 3.5 m. ") + (vr ? t("Das Tool hat diese Variante gerechnet und in der Liste markiert.", "The tool computed this option.") : t("Auf dieser Parzelle bringt das keine grössere Fläche.", "No larger area on this plot.")), [art(feld(a, "abstand_red_artikel")), "§ 270 Abs. 1 PBG"].filter(Boolean).join("; ")); }
    // 7b Höhe bis 12 m: kein Zuschlag nach § 270 Abs. 2
    if (R && R.hoch) { var v12 = (vs || []).filter(function (v) { return v.h12; })[0]; h(v12 ? "drin" : "ja", t("Niedriger bauen, enger stellen", "Build lower, place closer"), v12 ? zahl(v12.gf) + " m² " + t("mit Höhe bis 12 m", "with height up to 12 m") : t("Abstand ", "distance ") + zahl(R.hoch, 1) + " m → 3.5 m", t("Ab 12 m Höhe wächst der kantonale Mindestabstand hinter der 20-m-Zone ab Strasse um die Mehrhöhe (hier auf ", "Above 12 m height the cantonal minimum distance grows by the extra height (here to ") + zahl(R.hoch, 1) + t(" m). Bauten bis 12 m Fassadenhöhe dürfen mit 3.5 m bzw. dem BZO-Abstand näher an die Grenze und zueinander. ", " m). Buildings up to 12 m may stand closer. ") + (v12 ? t("Das Tool hat diese Variante gerechnet und in der Liste markiert.", "The tool computed this option.") : t("Auf dieser Parzelle bringt das keine grössere Fläche; eine Staffelung (hohe Bauten vorne, niedrige hinten) ist von Hand zu prüfen.", "No larger area here; check stepped heights manually.")), "§ 270 Abs. 2 PBG; § 271 PBG"); }
    // 8 Näherbaurecht
    if (R && umg) { var R3 = raster(a, k, umg, { red: 99 }); if (window.APB_DEBUG) window.APB_DEBUG.R3 = R3; var plus = R3.flaeche - R.flaeche; if (plus > 10) h("bed", t("Näherbaurecht mit den Nachbarn", "Proximity agreement with neighbours"), t("Baufeld +", "envelope +") + zahl(plus) + " m²", t("Per Vereinbarung mit den Nachbarn darf der Grenzabstand unterschritten werden (gerechnet: auf 3.5 m), vorbehalten wohnhygienische und feuerpolizeiliche Anforderungen. Am besten als Dienstbarkeit im Grundbuch, sonst gilt es nur für das bestimmte Gebäude.", "Boundary distance may be reduced by agreement (computed: 3.5 m).") + (feld(a, "naeherbau_ausgeschlossen") ? t(" Achtung: Die BZO schliesst das Näherbaurecht in dieser Zone aus.", " Note: excluded by the municipal code.") : ""), "§ 270 Abs. 3 PBG; VB.2015.00349"); }
    // 8b Grenzbau / geschlossene Überbauung
    var gbOk = /geschlossene Bauweise/i.test(z.hinweis || "") && !/keine geschlossene/i.test(z.hinweis || "");
    h(gbOk ? "bed" : "nein", t("Grenzbau / geschlossene Überbauung", "Building on the boundary"), gbOk ? t("Grenzabstand auf der Anbauseite entfällt", "no boundary distance on that side") : "–", (gbOk ? t("Die BZO erlaubt hier das Bauen an die Grenze (siehe Zonenhinweis). ", "The building code allows building on the boundary here. ") : t("Grundsätzlich gilt die offene Überbauung; geschlossen nur, wo BZO, Gestaltungs-, Quartier- oder Baulinienplan es erlauben (§ 286 PBG). ", "Open development applies unless the code allows closed development (§ 286 PBG). ")) + t("Voraussetzungen (§ 287 PBG): keine Mindestabstände verletzt; Bautiefe ohne Zustimmung des Nachbarn 14 m, in Zentrums- und Industriezonen 20 m ab Verkehrsbaulinie; rückwärtig muss der Nachbar anbauen können. Öffnungen in der Grenzfassade nur mit Zustimmung (§ 289 PBG). Im Tool nicht gerechnet.", "Conditions (§ 287 PBG): depth 14 m (20 m in central zones) without neighbour consent. Not computed."), "§§ 286, 287, 289 PBG"); 
    // 9 Vorspringende Gebäudeteile
    h("ja", t("Balkone und Erker im Grenzabstand", "Balconies within the boundary distance"), t("bis 2 m vor die Fassade", "up to 2 m"), t("Balkone, Erker und andere vorspringende Gebäudeteile dürfen bis 2 m in den Grenzabstand ragen, auf höchstens ", "Projecting parts may extend up to 2 m into the distance, on at most ") + (neu ? t("der Hälfte", "half") : t("einem Drittel", "a third")) + t(" der Fassadenlänge. Offene Balkone zählen nicht an die Ausnützung.", " of the facade length; open balconies do not count."), neu ? "§ 6c ABV" : t("§ 260 Abs. 3 PBG (Fassung vor der Harmonisierung)", "§ 260 para. 3 PBG (old)"));
    // 10 Unterirdisch, Kleinbauten
    h("ja", t("Tiefgarage und Keller bis an die Grenze", "Underground parking up to the boundary"), t("abstandsfrei", "no distance"), t("Unterirdische Bauten und Unterniveaubauten ohne Öffnungen gegen den Nachbarn unterliegen keinen Abstandsvorschriften, sofern die BZO nichts anderes bestimmt. Gegenüber Strassen gilt der Strassenabstand bzw. die Baulinie.", "Underground structures without openings need no boundary distance."), "§ 269 PBG");
    h("ja", t("Kleinbauten und Anbauten", "Small and annex buildings"), t("je bis 50 m²", "up to 50 m² each"), t("Velo-, Geräte- und Gartenhäuser bis 50 m² Grundfläche und 4 m Höhe (5 m bei Schrägdach) mit Nebennutzflächen zählen nicht an die Ausnützung und dürfen 3.5 m neben andere Gebäude. ", "Small buildings up to 50 m² with ancillary use do not count.") + (feld(a, "kleinbauten_bmz") ? t("Zusätzliche Baumassenziffer für Klein- und Anbauten: ", "Additional volume ratio: ") + feld(a, "kleinbauten_bmz") + " m³/m² = " + zahl(feld(a, "kleinbauten_bmz") * A) + " m³." : ""), "§ 2a ABV; § 273 PBG");
    // 11 Dämmung
    if (neu) h("ja", t("Dicke Wärmedämmung", "Thick insulation"), t("Fassadenhöhe +25 cm", "facade height +25 cm"), t("Ist die Dämmung dicker als 20 cm, darf die Fassadenhöhe um das Mehrmass überschritten werden, höchstens 25 cm. Bei Überbauungs-, Grünflächen- und Baumassenziffer zählt die Fassade nur bis 35 cm Stärke.", "Facade height may exceed by up to 25 cm for insulation over 20 cm."), "§ 280 Abs. 4, §§ 256–258 PBG");
    // 12 Ausnützungsübertragung
    h("bed", t("Ausnützung vom Nachbarn übernehmen", "Transfer of floor area from a neighbour"), "–", t("Nicht beanspruchte Ausnützung einer Nachbarparzelle derselben Zone kann vertraglich übertragen werden. Voraussetzung: räumliche Nähe und gute Einordnung. Gerichtlich geschützt wurde z. B. +25 % über 60 m Distanz.", "Unused floor area of a neighbouring plot in the same zone can be transferred by contract."), "§ 259 PBG; RB 1997 Nr. 91; VB.2016.00676");
    // 13 Parkierung, Pflichten
    h("bed", t("Weniger Pflichtparkplätze", "Fewer mandatory parking spaces"), t("kleinere Tiefgarage", "smaller garage"), t("Auf Antrag kann eine tiefere Zahl Abstellplätze bewilligt werden, wenn der öffentliche Grund nicht übermässig beansprucht wird – mit Mobilitätskonzept. ", "A lower number of parking spaces can be approved with a mobility concept. ") + (feld(a, "pp_regel") || ""), "§§ 242–243 PBG");
    if (feld(a, "mindest_az_anteil")) h("ja", t("Pflicht: Mindestausnützung", "Duty: minimum density"), Math.round(feld(a, "mindest_az_anteil") * 100) + " % = " + zahl(feld(a, "mindest_az_anteil") * gf) + " m²", t("Die BZO verlangt, dass mindestens dieser Anteil der zulässigen Ausnützung gebaut wird, sofern örtlich möglich.", "The code requires at least this share of the permitted density."), art(feld(a, "mindest_artikel") || ""));
    var da = feld(a, "dachaufbauten");
    h("ja", t("Dachaufbauten", "Dormers and roof structures"), t("bis ", "up to ") + (da ? Math.round(da * 100) : neu ? 50 : 33) + t(" % der Fassadenlänge", " % of facade length"), t("Gauben und andere Aufbauten, die über die Dachebene ragen oder bei Flachdächern den Attika-Rücksprung unterschreiten, dürfen zusammen höchstens diesen Anteil der Fassadenlänge belegen. Kamine, Solaranlagen und kleine technische Aufbauten zählen nicht.", "Dormers may occupy at most this share of the facade length."), da ? art("(Dachaufbauten)") + "; § 292 PBG" : "§ 292 PBG");
    if (k.whg > 8) h("ja", t("Pflicht: hindernisfrei", "Duty: barrier-free"), t("alle Wohnungen zugänglich", "all units accessible"), t("Bei mehr als acht Wohnungen müssen alle Wohnungen für Menschen mit Behinderungen zugänglich sein (Lift), das Innere anpassbar.", "More than eight units: all must be accessible."), "§ 239a Abs. 2 PBG");
    if (k.whg > 2) h("ja", t("Pflicht: Spiel- und Ruheflächen", "Duty: play and rest areas"), t("im Umgebungsplan", "in the site plan"), t("Bei Mehrfamilienhäusern sind in angemessenem Umfang verkehrssichere Kinderspielplätze, Freizeit- oder Pflanzgärten bzw. Ruheflächen anzulegen; die BZO kann Mindestmasse festlegen.", "Apartment buildings need play and rest areas."), "§ 248 PBG");
    if (z.gfz_gruen) h("ja", t("Pflicht: Grünflächenziffer", "Duty: green space ratio"), "min. " + zahl(z.gfz_gruen * A) + " m²", t("Begrünte Flächen über der Tiefgarage zählen mit, wenn die Humusschicht eine dauerhafte Bepflanzung erlaubt.", "Planted areas above underground parking count with sufficient soil."), "§ 257 PBG; § 12 ABV");
    return H;
  }
  function hebelHTML(H) {
    if (!H.length) return "";
    var ST = { drin: t("eingerechnet", "included"), ja: t("anwendbar", "applicable"), bed: t("mit Voraussetzung", "conditional"), nein: t("hier nicht", "not here") };
    return '<details class="pz-hebel" open><summary>' + t("Hebel: was das Baurecht zusätzlich erlaubt", "Levers: what the law additionally allows") + "</summary><p class=\"muted small\">" + t("Je Parzelle geprüft. «eingerechnet» steckt schon in den Varianten, die übrigen Hebel kommen dazu. Wirkungen sind Grössenordnungen nach Gesetz und BZO, keine Bewilligungszusage.", "Checked per plot; effects are orders of magnitude, not a permit.") + '</p><ul class="pz-hebel-l">' +
      H.map(function (x) { return '<li class="h-' + x.st + '"><div><b>' + esc(x.titel) + '</b><em>' + ST[x.st] + "</em></div><span>" + esc(x.wirkung) + "</span><small>" + esc(x.text) + "</small><small class=\"r\">" + esc(x.recht) + "</small></li>"; }).join("") + "</ul></details>";
  }
  function renderVolumen(a, k) {
    var box = root.querySelector(".pz-vol"); root.querySelector(".pz-mix").hidden = true; root.querySelector(".pz-edit").hidden = true;
    box.innerHTML = '<div class="pz-sek"><h4>' + t("2 · Volumen", "2 · Massing") + '</h4><p class="muted small">' + t("Strassen, Nachbarbauten und Bestand werden geladen, Varianten werden gerechnet …", "Loading streets, neighbours and existing buildings, computing options …") + "</p></div>"; box.hidden = false;
    if (!k.ring) return;
    var mein = lauf, A = a.re.LandRegistryArea || 0;
    function oben(txt) { var el = root.querySelector(".pz-areal"); if (el && aktuell === a) { el.innerHTML = txt; el.hidden = !txt; } }
    function stopp(txt) { box.innerHTML = '<div class="pz-sek"><h4>' + t("2 · Volumen", "2 · Massing") + '</h4><p class="pz-hint warn">' + txt + "</p>" + keineLoesungHTML() + "</div>"; keineLoesungVerbinden(box); }
    var EBG = t(" Bahnanlagen unterstehen dem Eisenbahngesetz: Bauten für den Bahnbetrieb bewilligt das BAV (Art. 18 EBG). Für andere Bauten gilt das kantonale Recht, die Bahn wird angehört und muss zustimmen, wenn Bahngrund beansprucht wird (Art. 18m EBG).", " Railway facilities are governed by the Railways Act (Art. 18, 18m EBG).");
    if (k.keinWohnen) { oben(""); } else gleise(k.ring).then(function (gl) {
      if (mein !== lauf || aktuell !== a) return;
      if (gl) { var tx = t("Auf der Parzelle liegen Gleise (swissTLM3D): Bahngrund.", "Railway tracks on the plot (swissTLM3D): railway land.") + EBG + t(" Deshalb rechnet das Tool hier keine Varianten. Mit Bahn und Bauamt klären.", " No options are computed. Clarify with the railway and the building authority."); oben(tx); stopp(tx); return; }
      var w = [];
      if (a.bahn) w.push(t("Möglicherweise Bahngrund: Für die Parzelle gibt es einen Eintrag im Kataster der belasteten Standorte im öffentlichen Verkehr (Bahn, Bus, Schiff). Es liegen keine Gleise darauf.", "Possibly railway land: the plot is listed in the contaminated sites register for public transport; no tracks on it.") + EBG + t(" Eigentum und Nutzung mit dem Bauamt klären.", " Check ownership and use with the building authority."));
      if (A > 10000) w.push(t("Grosses Areal (", "Large site (") + zahl(A) + t(" m²): Solche Flächen werden meist über einen Gestaltungsplan oder eine Arealüberbauung mit Erschliessung und Etappen entwickelt. Die Varianten zeigen nur, was die Regelbauweise auf der ganzen Fläche zulässt.", " m²): such sites are usually developed through a design plan; the options only show what standard rules allow on the whole plot."));
      oben(w.map(function (x) { return "<p>" + x + "</p>"; }).join(""));
      if (A > 100000) { stopp(t("Die Parzelle ist mit ", "At ") + zahl(A) + t(" m² zu gross für die automatische Volumenstudie.", " m² the plot is too large for the automatic study.")); return; }
      volumenRechnen();
    });
    if (k.keinWohnen) { box.innerHTML = '<div class="pz-sek"><h4>' + t("2 · Volumen", "2 · Massing") + '</h4><p class="pz-hint warn">' + t("In dieser Zone sind keine Wohnungen vorgesehen – deshalb kein Wohnungsvolumen. Für eine Umzonung oder Sondernutzung ist eine Abklärung mit der Gemeinde nötig.", "No housing in this zone.") + "</p>" + keineLoesungHTML() + "</div>"; keineLoesungVerbinden(box); return; }
    function volumenRechnen() {
    umgebung(k.ring).then(function (umg) { return gwrLaden(umg).then(function () { return umg; }); }).then(function (umg) {
      if (mein !== lauf || aktuell !== a) return;
      var R = raster(a, k, umg);
      var gaFrei = feld(a, "grosser_abstand_frei"), RICHT = { S: [0, -1], W: [-1, 0], O: [1, 0], N: [0, 1] };
      if (gaFrei && (a.zone || {}).ga_g) (Array.isArray(gaFrei) ? gaFrei : ["S", "W", "O", "N"]).map(function (x) { return RICHT[x]; }).forEach(function (d) { var Rx = raster(a, k, umg, { gDir: d }); if (Rx && R && Rx.flaeche > R.flaeche + 1) R = Rx; });
      aktuellR = R; aktuellUmg = umg; rwAktualisieren(null);
      var bfZ = root.querySelector('[data-kv="bf"] b'), bfS = root.querySelector('[data-kv="bf"] small');
      if (bfZ && R) { bfZ.innerHTML = "ca. " + zahl(R.flaeche) + " m² " + marke("calc"); if (bfS) bfS.textContent = t("nach Grenz-, Strassen- und Nachbarabständen, Baulinien und Zonengrenze", "after boundary, street and neighbour distances, building lines and zone limits"); }
      if (window.APB_DEBUG) window.APB_DEBUG.R = R;
      if (letzteParzelle) zeichneParzelle(a, k);          // mit Strassenseite neu zeichnen
      if (!k.gf && R && R.flaeche >= 260 && k.geschosse && a.zone && ohneZiffer(a.zone) && !k.teilzonen) {   // Zone ohne Ziffer: Baufeld erst nach dem Raster bekannt
        k.bfA = R.flaeche; k.gf = k.bfA * k.geschosse; k.baufeldModus = true; k.baufeldAuto = a.zone.gf_modus !== "baufeld"; k.dichte = t("keine Ziffer – Grundmasse", "no ratio – basic dimensions");
        var wb = root.querySelector(".pz-werte h4");
        if (wb) wb.insertAdjacentHTML("afterend", zeile(t("Dichte", "Density"), esc(k.dichte), "", INFO.gf, "bzo") + zeile(t("Geschossfläche max.", "Max. floor area"), "ca. " + zahl(k.gf) + " m²", t("Baufeld × Vollgeschosse (Obergrenze)", "envelope × storeys (upper bound)"), INFO.gf, "calc") + '<p class="pz-hint">' + t("Die BZO setzt für diese Zone keine Dichteziffer. Das Tool rechnet die Kapazität aus Baufeld × zulässige Vollgeschosse – eine Obergrenze. Die bewilligbare Fläche hängt besonders in Kern- und Zentrumszonen stark von Gestaltung, Kernzonenplan und Ermessen der Baubehörde ab.", "No density ratio in the code: envelope × storeys as upper bound.") + "</p>");
        rwAktualisieren(null);
      }
      var vs = generieren(a, k, R), bestand = bestandListe(k, umg); aktuellBestand = bestand; if (window.APB_DEBUG) window.APB_DEBUG.vs = vs;
      // BZO-Hebel: Grenzabstand kleiner je weggelassenes Vollgeschoss (z. B. Uster Art. 45, Greifensee Art. 27) bzw. je 3 m weniger Höhe
      var z0 = a.zone || {}, red = feld(a, "abstand_red_vg") || feld(a, "abstand_red_3m"), vgZ0 = z0.vg || k.geschosse;
      if (red && vgZ0 > 1 && /^(W|L)/.test(a.zoneKey || "")) for (var w0 = 1; w0 <= Math.min(2, vgZ0 - 1); w0++) {
        var R2 = raster(a, k, umg, { red: w0 * red, gDir: R && R.gDir }), v2 = generieren(a, k, R2, { nCap: vgZ0 - w0, red: w0 * red }).sort(function (x, y) { return y.gf - x.gf; })[0];
        var gBest = Math.max.apply(null, vs.map(function (x) { return x.gf; }).concat([0]));
        if (v2 && v2.gf > gBest + 5) { v2.R = R2; v2.red = { w: w0, m: w0 * red }; v2.name += t(" · −" + w0 + " VG, Abstand −", " · −" + w0 + " storey, distance −") + zahl(w0 * red, 1) + " m"; vs.forEach(function (x) { x.max = false; }); v2.max = true; vs.push(v2); }
      }
      // § 270 Abs. 2 PBG: bis 12 m Höhe kein Zuschlag zum Mindestabstand – niedrigere Bauten dürfen enger stehen
      if (R && R.hoch && R.flaeche > 1500 && a.zone && !k.teilzonen) {
        var z3 = JSON.parse(JSON.stringify(a.zone)); ["fh", "gh"].forEach(function (f) { if (z3[f]) z3[f] = Math.min(z3[f], 12); }); if (!z3.fh && !z3.gh) z3.fh = 12; z3.vg_bzo = a.zone.vg || k.geschosse; if (z3.vg) z3.vg = Math.min(z3.vg, Math.floor((12 - SOCKEL) / GH));   // § 255 Abs. 3: Schwelle bleibt bei der zulässigen VG-Zahl der BZO
        var a3 = Object.assign({}, a, { zone: z3 }), k3 = kennwerte(a3), R5 = raster(a3, k3, umg, { gDir: R.gDir });
        var v5 = R5 && generieren(a3, k3, R5).sort(function (x, y) { return y.gf - x.gf; })[0], gB5 = Math.max.apply(null, vs.map(function (x) { return x.gf; }).concat([0]));
        if (v5 && v5.gf > gB5 + 5) {
          v5.R = R5; v5.a2 = a3; v5.k2 = k3; v5.aus = v5.agf / k.gf; v5.h12 = true;
          v5.name += t(" · Höhe bis 12 m", " · height up to 12 m");
          v5.limit = (v5.limit || []).concat([t("niedriger gebaut: kein Zuschlag zum Abstand nach § 270 Abs. 2 PBG", "lower height: no extra distance under § 270 para. 2 PBG")]);
          vs.forEach(function (x) { x.max = false; }); v5.max = true; vs.push(v5);
        }
      }
      // Arealüberbauung (§§ 69–73 PBG): nur mit Bonus aus der BZO und ab Mindestfläche; Abstände gegen Nachbarn bleiben (§ 72 Abs. 2 PBG)
      var aMin = feld(a, "areal_min"), aZ = feld(a, "areal_zonen");
      if (aMin && k.A >= aMin && (!aZ || aZ.indexOf(a.zoneKey) >= 0) && !k.teilzonen && a.zone) {
        var z1 = a.zone, z2 = JSON.parse(JSON.stringify(z1)), rel = feld(a, "areal_bonus_rel"), abs = feld(a, "areal_bonus_abs"), vgp = feld(a, "areal_vg_plus"), fhp = feld(a, "areal_fh_plus"), lp = feld(a, "areal_laenge");
        var fhMin = feld(a, "areal_fh_min_areal"); if (fhMin && k.A < fhMin) fhp = 0;
        if (rel) { if (z2.az) z2.az *= 1 + rel; if (z2.bmz) z2.bmz *= 1 + rel; }
        if (abs && z2.bmz) z2.bmz += abs;
        if (feld(a, "areal_vg")) z2.vg = feld(a, "areal_vg"); else if (vgp && z2.vg) z2.vg += vgp;
        if (feld(a, "areal_vg_frei") && (z2.fh || z2.gh)) delete z2.vg;   // Geschosszahl frei innerhalb der Höhe
        if (feld(a, "areal_fh")) z2.fh = feld(a, "areal_fh"); else if (fhp) { ["fh", "gh", "fh_attika", "fh_giebel"].forEach(function (f) { if (z2[f]) z2[f] = Math.round((z2[f] + fhp) * 10) / 10; }); if (!z1.fh && !z1.gh && z2.vg) z2.fh = z2.vg * GH + fhp; }
        if (lp === "frei") z2.laenge = null; else if (lp === "x2" && z2.laenge) z2.laenge *= 2; else if (/^\+/.test(String(lp)) && z2.laenge) z2.laenge += parseFloat(String(lp).slice(1)); else if (typeof lp === "number") z2.laenge = lp;
        var bonus = z2.az !== z1.az || z2.bmz !== z1.bmz || z2.vg !== z1.vg || z2.fh !== z1.fh || z2.laenge !== z1.laenge;
        if (bonus) {
          var a2 = Object.assign({}, a, { zone: z2 }), k2 = kennwerte(a2), R4 = raster(a2, k2, umg, { gDir: R && R.gDir });
          var v4 = R4 && generieren(a2, k2, R4).sort(function (x, y) { return y.gf - x.gf; })[0];
          var gB = Math.max.apply(null, vs.map(function (x) { return x.gf; }).concat([0]));
          if (v4 && v4.gf > gB + 5) {
            v4.R = R4; v4.a2 = a2; v4.k2 = k2; v4.areal = true; v4.max = false; v4.aus = v4.agf / k.gf;
            v4.name += t(" · Arealüberbauung", " · special development");
            v4.limit = (v4.limit || []).concat([t("Voraussetzung: Arealüberbauung bewilligt (§ 71 PBG)", "requires approved special development (§ 71 PBG)")]);
            vs.push(v4);
          }
        }
      }
      vs.forEach(function (v) { if (bestand.length) v.ersatz = true; });
      var kopf = '<div class="pz-sek"><h4>' + t("2 · Volumen", "2 · Massing") + "</h4>" + bestandHTML(a, k, bestand, vs);
      var leer = '<p class="pz-hint warn">' + (!k.gf && a.zone && !k.keinWohnen && !(R && R.flaeche < 260 && ohneZiffer(a.zone)) ? t("Für diese Zone ist keine Dichte (AZ, BMZ oder ÜZ) erfasst – das Tool berechnet keine Geschossfläche, statt sie zu schätzen. Werte in der BZO bzw. im Kernzonenplan nachschlagen.", "No density recorded for this zone – no floor area computed. Check the building code.") : R && R.flaeche < 260 ? t("Das zulässige Baufeld ist mit ca. ", "The permitted envelope of approx. ") + zahl(R.flaeche) + (R.nLinien || R.sperr ? t(" m² zu klein für einen sinnvollen Neubau (Grenz- und Strassenabstände, Abstandslinien bzw. Gewässerraum aus dem ÖREB).", "") : t(" m² zu klein für einen sinnvollen Neubau (Grenz- und Strassenabstände).", "")) + t("", " m² is too small for a new building.") + (bestand.length ? t(" Prüfen Sie die Aufstockung des Bestands.", " Check extending the existing building.") : "") : t("Im Baufeld (ca. ", "The permitted envelope (approx. ") + zahl(R.flaeche) + t(" m²) hat kein Neubau nach Regelbauweise Platz – es ist zu schmal oder zu verwinkelt", " m²) is too narrow for a new building") + ((a.zone || {}).tiefe_min ? t(" (Gebäudebreite mind. ", " (min. width ") + a.zone.tiefe_min + " m)" : "") + ". " + t("Mögliche Wege: ", "Options: ") + (bestand.length ? t("Umbau/Aufstockung des Bestands, ", "converting/extending the existing building, ") : "") + t("Näherbaurecht mit den Nachbarn, Zusammenlegung mit einer Nachbarparzelle oder Gestaltungsplan.", "agreement with neighbours, merging plots or a design plan.")) + "</p>" + keineLoesungHTML();
      var sk = R.kanten.filter(function (e) { return e.strasse; }).length;
      var liste = vs.length ? '<div class="pz-ersatz"><p class="muted small">' + (bestand.length ? t("Ersatzneubau – der Bestand wird abgebrochen. ", "Replacement – existing buildings are demolished. ") : "") + t("Varianten nach Punktzahl der Setzung sortiert (0–100)", "Options sorted by siting score (0–100)") + iKnopf(INFO.score) + "</p><p class=\"muted small\">" + t("Zulässiges Baufeld ca. ", "Permitted envelope approx. ") + zahl(R.flaeche) + " m² · " + (sk ? t("Strassenseite erkannt – Vorzone ", "Street side detected – forecourt ") + ((a.zone || {}).vorzone != null ? a.zone.vorzone : VORZONE) + " m" : t("keine Strasse direkt angrenzend", "no adjacent street")) + '</p>' + (R.baulinienIgnoriert ? '<p class="pz-hint warn">' + t("Die Baulinien konnten nicht eindeutig einer Strassenseite zugeordnet werden – das Baufeld ist ohne sie gerechnet. Baulinien im ÖREB-Auszug prüfen.", "Building lines could not be assigned; envelope computed without them.") + "</p>" : "") + '<ul class="pz-var">' + vs.map(function (v, i) {
        return '<li><button type="button" data-i="' + i + '" aria-pressed="' + (i === 0) + '"><b>' + esc(v.name) + '</b><span class="sc">' + v.score + ' <i>' + t("Punkte", "points") + "</i></span><small>" + (v.max ? '<em class="pz-max">' + t("max. Fläche", "max. area") + "</em> " : "") + v.teile.length + " " + t("Baukörper", "volumes") + " · " + v.n + " " + (v.n === 1 ? t("Geschoss", "storey") : t("Geschosse", "storeys")) + (v.dg ? " + " + (v.dach === "attika" ? "Attika" : "DG") : "") + " · GF\u00a0" + zahl(v.gf) + "\u00a0m² · " + Math.round(v.aus * 100) + "\u00a0%" + (v.limit ? '<br><span class="pz-lim">' + t("begrenzt durch ", "limited by ") + esc(v.limit.join(" + ")) + "</span>" : "") + "</small><span class=\"bar\"><i style=\"width:" + v.score + '%"></i></span></button></li>';
      }).join("") + '</ul><div class="pz-why"></div><button type="button" class="btn pz-go">' + t("Dieses Volumen entwerfen", "Refine this massing") + '<span class="arr"></span></button></div>' : leer;
      if (vs.length) { var bw = bestV(vs), wz = root.querySelector(".pz-whg"), wq = root.querySelector(".pz-whg-q"); k.whg = mixRechnen(bw).total; if (wz) wz.textContent = t("bis ca. ", "up to approx. ") + k.whg; if (wq) wq.textContent = t("Variante «", "option «") + bw.name + t("» (grösste Fläche) · ", "» (largest area) · "); }
      aktuellHebel = hebelListe(a, k, R, umg, vs);
      box.innerHTML = kopf + liste + hebelHTML(aktuellHebel) + "</div>"; keineLoesungVerbinden(box);
      var gew = vs[0]; aufstockungAnzeigen.vs = vs;
      function waehleV(i) { gew = vs[i]; aktuellR = gew.R || R; rwAktualisieren(gew); Array.prototype.forEach.call(box.querySelectorAll(".pz-var button"), function (b) { b.setAttribute("aria-pressed", +b.dataset.i === i); }); box.querySelector(".pz-why").innerHTML = gruende(gew); root.querySelector(".pz-mix").hidden = true; root.querySelector(".pz-edit").hidden = true; zeigeVolumen(gew, null); }
      Array.prototype.forEach.call(box.querySelectorAll(".pz-var button"), function (b) { b.addEventListener("click", function () { waehleV(+b.dataset.i); }); });
      var go = box.querySelector(".pz-go"); if (go) go.addEventListener("click", function () { var kopie = JSON.parse(JSON.stringify(gew, function (k2, v2) { return /^(R|a2|k2)$/.test(k2) ? undefined : v2; })); editor(kopie, gew.a2 || a, gew.k2 || k); root.querySelector(".pz-edit").scrollIntoView({ behavior: "smooth", block: "start" }); });
      // Bestand: Umschalten Ersatzneubau / Aufstockung
      function ersatzZeigen() {
        Array.prototype.forEach.call(box.querySelectorAll(".pz-modus button"), function (x) { x.setAttribute("aria-pressed", x.dataset.m === "ersatz"); });
        var au = box.querySelector(".pz-auf"); if (au) au.innerHTML = "";
        var e = box.querySelector(".pz-ersatz"); if (e) { e.hidden = false; box.querySelector(".pz-var").hidden = false; box.querySelector(".pz-why").hidden = false; box.querySelector(".pz-go").hidden = false; }
        root.querySelector(".pz-mix").hidden = true; root.querySelector(".pz-edit").hidden = true;
        if (gew) { rwAktualisieren(gew); zeigeVolumen(gew, null); } else zeigeBestand();
      }
      Array.prototype.forEach.call(box.querySelectorAll(".pz-modus button"), function (bt) {
        bt.addEventListener("click", function () {
          if (bt.dataset.m === "ersatz") return ersatzZeigen();
          Array.prototype.forEach.call(box.querySelectorAll(".pz-modus button"), function (x) { x.setAttribute("aria-pressed", x === bt); });
          var e = box.querySelector(".pz-ersatz"); if (e) e.hidden = true;
          root.querySelector(".pz-mix").hidden = true; root.querySelector(".pz-edit").hidden = true;
          aufstockungAnzeigen(a, k, R, bestand, box, ersatzZeigen);
        });
      });
      if (vs.length) waehleV(0); else zeigeBestand();
    });
    }
  }

  /* ---------- Ablauf ---------- */
  var status = root.querySelector(".pz-status");
  function meldung(m, fehler) { status.textContent = m || ""; status.classList.toggle("err", !!fehler); }
  var lauf = 0;   // jede neue Auswahl verwirft noch laufende Antworten der vorherigen
  function waehle(treffer) {
    var mein = ++lauf;
    root.querySelector(".pz-liste").innerHTML = "";
    root.querySelector(".pz-q").value = treffer.label;
    try { sessionStorage.setItem("apb-pz-letzte", JSON.stringify({ lat: treffer.lat, lon: treffer.lon, label: treffer.label })); } catch (e) {}
    meldung(t("Parzelle und ÖREB-Kataster werden abgefragt …", "Querying plot and PLR cadastre …"));
    praesentation(false); gwrHoehen = null; gwrAttr = null; aktuellBestand = []; letzte = null; aktuellR = null; aktuellUmg = null; bodenH = null; hangE = null;
    root.querySelector(".pz-res").hidden = true; root.querySelector(".pz-vol").hidden = true; root.querySelector(".pz-mix").hidden = true; root.querySelector(".pz-edit").hidden = true;
    parzelleAn(treffer.lat, treffer.lon).then(function (p) {
      if (!p.egris_egrid) throw new Error("ohne EGRID");
      return Promise.all([oereb(p.egris_egrid), bzo()]);
    }).then(function (r) {
      if (mein !== lauf) return;
      var a = auswerten(r[0], r[1]); aktuell = a; meldung("");
      var plz = (String(treffer.label || "").match(/\b(8\d{3})\b/) || [])[1];   // Ortsteil-Werte der BZO (z. B. Volketswil KII: AZ nach Ortsteil)
      function nachPlz(zz) { return plz && zz && zz.az_plz && zz.az_plz[plz] != null ? Object.assign({}, zz, { az: zz.az_plz[plz] }) : zz; }
      a.zone = strenger(a.gem, nachPlz(a.zone), a.zoneKey); (a.teilzonen || []).forEach(function (tz) { tz.zone = strenger(a.gem, nachPlz(tz.zone), tz.key); }); a.plz = plz;
      a.k = kennwerte(a); if (window.APB_DEBUG) window.APB_DEBUG.a = a; render(a, a.k);
    }).catch(function (e) {
      if (mein !== lauf) return;
      var m = String(e && e.message || "");
      if (e instanceof TypeError || e instanceof ReferenceError) { if (window.console) console.error(e); }   // Programmfehler sichtbar lassen
      meldung(/Zeitüberschreitung|fetch|network|Load failed/i.test(m) ? t("Ein Geodienst antwortet gerade nicht. Bitte in einer Minute nochmals versuchen.", "A geodata service is not responding. Please try again in a minute.")
        : /keine Parzelle/.test(m) ? t("An dieser Stelle wurde keine Parzelle gefunden.", "No plot found at this location.")
        : t("Für diesen Ort konnte kein ÖREB-Auszug geladen werden. Das Tool deckt nur den Kanton Zürich ab.", "No PLR extract for this location. The tool covers the Canton of Zurich only."), true);
    });
  }
  var form = root.querySelector(".pz-such"), q = root.querySelector(".pz-q"), liste = root.querySelector(".pz-liste"), timer = null, sucheNr = 0;
  q.addEventListener("input", function () {
    clearTimeout(timer);
    var v = q.value.trim(); if (v.length < 3) { liste.innerHTML = ""; return; }
    timer = setTimeout(function () {
      var nr = ++sucheNr;
      suche(v).then(function (rs) {
        if (nr !== sucheNr) return;   // ältere Antwort nach neuerer Eingabe
        var info = !rs.length ? t("Keine Adresse im Kanton Zürich gefunden. Das Werkzeug deckt nur den Kanton Zürich ab.", "No address found in the Canton of Zurich. The tool covers the Canton of Zurich only.") : !rs[0].st ? t("Diese Strasse wurde nicht gefunden – ähnliche Treffer:", "Street not found – similar results:") : rs.length && !rs[0].ort ? t("An diesem Ort nicht gefunden – Treffer an anderen Orten im Kanton Zürich:", "Not found at this place – results elsewhere in the canton:") : rs.length && !rs[0].nm ? t("Diese Hausnummer wurde nicht gefunden – Treffer an derselben Strasse:", "House number not found – same street:") : "";
        liste.innerHTML = (info ? '<li class="pz-li-info muted small">' + info + "</li>" : "") + rs.map(function (r, i) { return '<li><button type="button" data-i="' + i + '"><span>' + esc(r.label) + "</span><small>" + (r.art === "parcel" ? t("Parzelle", "Plot") : t("Adresse", "Address")) + "</small></button></li>"; }).join("");
        Array.prototype.forEach.call(liste.querySelectorAll("button"), function (b) { b.addEventListener("click", function () { waehle(rs[+b.dataset.i]); }); });
      }).catch(function () {});
    }, 250);
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); var b = liste.querySelector("button"); if (b) b.click(); });
  root.querySelector(".pz-std").addEventListener("change", function (e) { standard = e.target.value; if (aktuell) { praesentation(false); aktuell.k = kennwerte(aktuell); render(aktuell, aktuell.k); } });
  // 3D starten, sobald eingeloggt
  // Letzte Parzelle wiederherstellen (z. B. wenn das Handy die Seite neu geladen hat)
  function wiederherstellen() { if (aktuell) return; try { var l = JSON.parse(sessionStorage.getItem("apb-pz-letzte") || "null"); if (l && l.lat) waehle(l); } catch (e) {} }
  if (document.documentElement.classList.contains("pz-on")) { karte(); wiederherstellen(); }
  document.addEventListener("pz-login", function () { karte(); wiederherstellen(); });
})();
