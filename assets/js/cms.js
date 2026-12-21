/* ==========================================================================
   apb architekten ag – CMS (Testversion)
   Bearbeitet Projekte, Bilder, Pläne, Startseite. Änderungen landen als Entwurf im Browser
   (localStorage) und werden beim Veröffentlichen als ein Commit nach GitHub geschrieben:
   assets/data/cms.json + hochgeladene Originalbilder (assets/img/cms/…). Danach baut GitHub die Seite neu.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {   // erst nach data.js (wird am Seitenende geladen)
  "use strict";
  var REPO = { owner: "dominik-mettler", name: "Website-apb", branch: "claude/apb-website-redesign-jmiwyv" };
  var KEY = "apb-cms-entwurf", TOKEN_KEY = "apb-cms-token", ZIEL_KEY = "apb-cms-ziel", LIVE = REPO.branch;
  try { localStorage.removeItem(TOKEN_KEY); } catch (e) {}   // früher «auf diesem Gerät merken»: Schlüssel gehört nur in sessionStorage
  // Ziel-Branch: nur für Tests umstellbar, gilt nur in diesem Tab
  function ziel() { try { return sessionStorage.getItem(ZIEL_KEY) || LIVE; } catch (e) { return LIVE; } }
  function testmodus() { return ziel() !== LIVE; }
  var D = window.APB || { projects: [], cats: [] };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function el(h) { var d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstChild; }
  var FAKTEN = ["Verfahren", "Status", "Fertigstellung", "Bearbeitung", "Bauherr", "Kosten", "Kosteneinhaltung", "Kenndaten", "Kennwerte", "Bauzeit", "Auszeichnung", "Label", "Adresse"];
  var STATUS = ["Realisiert", "In Ausführung", "In Planung", "Wettbewerb", "Nicht realisiert"];
  var BLOECKE = [["hero", "Startbilder (Karussell)", true], ["intro", "Einleitung «seit 1996»"], ["jubilaeum", "30 Jahre apb"], ["auswahl", "Projektauswahl (Leiste)"], ["aktuell", "Aktuell"],
    ["themen", "Themen"], ["leistungen", "Leistungen"], ["karte", "Projekte auf der Karte"], ["karriere", "Karriere"], ["kontakt", "Kontakt / Abschluss", true]];

  var root = $("[data-cms-app]"); if (!root) return;
  var PUB = { projekte: {}, neu: {}, startseite: {}, seiten: {} }, DRAFT = null, BLOBS = {}, UPL = {};   // UPL: Pfad -> Blob (noch nicht veröffentlicht)
  window.APB_BLOB = {};   // Pfad (ohne Endung) -> Objekt-URL, auch für die Vorschau-Fenster
  var byId = {}; D.projects.forEach(function (p) { byId[p.id] = p; });
  var tab = "projekte", aktuell = null, medienFilter = { q: "", art: "", projekt: "", aus: false };

  /* ---------- Entwurf ---------- */
  function speichern() { try { localStorage.setItem(KEY, JSON.stringify(DRAFT)); } catch (e) { meldung("Der Entwurf konnte in diesem Browser nicht gespeichert werden – der Speicher ist vermutlich voll. Bitte jetzt veröffentlichen oder unter «Veröffentlichen» den Entwurf als Datei sichern.", true); } status(); }
  function basisMerken() { try { localStorage.setItem(KEY + "-basis", JSON.stringify(PUB)); } catch (e) {} }
  // Neue Bilder überleben Neuladen und Absturz: IndexedDB statt nur Arbeitsspeicher
  var IDB = null;
  function idb() {
    if (!IDB) IDB = new Promise(function (res) { try { var q = indexedDB.open("apb-cms", 1); q.onupgradeneeded = function () { q.result.createObjectStore("dateien"); }; q.onsuccess = function () { res(q.result); }; q.onerror = function () { res(null); }; } catch (e) { res(null); } });
    return IDB;
  }
  function idbTun(modus, fn) {
    return idb().then(function (db) { if (!db) return null; return new Promise(function (res) { var t = db.transaction("dateien", modus), out = fn(t.objectStore("dateien")); t.oncomplete = function () { res(out); }; t.onerror = t.onabort = function () { res(null); }; }); });
  }
  function dateienLaden() {
    return idbTun("readonly", function (st) { return { k: st.getAllKeys(), v: st.getAll() }; }).then(function (o) {
      if (!o) return; o.k.result.forEach(function (pfad, i) { UPL[pfad] = o.v.result[i]; window.APB_BLOB[pfad.replace(/-orig\.(jpg|png)$/, "")] = URL.createObjectURL(o.v.result[i]); });
    }).catch(function () {});
  }
  function dateienLeeren() { return idbTun("readwrite", function (st) { st.clear(); }); }
  // Wurde inzwischen veröffentlicht (z. B. von jemand anderem oder das automatische Englisch)? Unberührtes nachführen, eigene Änderungen behalten.
  // Zusammenführen Feld für Feld: Unberührtes übernimmt den neueren Stand, eigene Änderungen bleiben.
  // Haben beide dasselbe Feld geändert, entscheidet die Person (Konflikt) – nie stillschweigend überschreiben.
  var FELDNAME = { name: "Name", ort: "Ort", sub: "Untertitel", text: "Kurztext", year: "Jahr", status: "Status", cats: "Kategorien", sel: "Auswahl", versteckt: "Ausblenden", bilder: "Fotos", plaene: "Pläne", facts: "Fakten", desc: "Projektbeschrieb", quellen: "Nachweise", team: "Beteiligte", geo: "Standort", seo: "Suchmaschinen", hero: "Startbilder", leiste: "Projektauswahl", kennzahlen: "Kennzahlen", lehre: "Lehrstelle" };
  function nachfuehren(alt, neu, ziel) {
    var konflikt = [], J = JSON.stringify;
    function drei(a, n, z, aufKonflikt) {   // liefert neuen Wert für z
      if (J(z) === J(a)) return n;
      if (J(n) === J(a) || J(n) === J(z)) return z;
      aufKonflikt(); return z;
    }
    function objekt(a, n, z, pfad, ohneKonflikt) {   // Felder eines Objekts zusammenführen
      a = a || {}; n = n || {}; var out = clone(z || {});
      Object.keys(Object.assign({}, a, n, out)).forEach(function (k) {
        var w = drei(a[k], n[k], out[k], function () { if (ohneKonflikt && ohneKonflikt.indexOf(k) > -1) return; konflikt.push({ pfad: pfad.concat([k]), fremd: n[k] === undefined ? null : clone(n[k]) }); });
        if (w === undefined) delete out[k]; else out[k] = clone(w);
      });
      return out;
    }
    ["projekte", "neu"].forEach(function (g) {
      var a = alt[g] || {}, n = neu[g] || {}, z = ziel[g] = ziel[g] || {};
      Object.keys(Object.assign({}, a, n, z)).forEach(function (id) {
        if (J(z[id]) === J(a[id])) { if (n[id] === undefined) delete z[id]; else z[id] = clone(n[id]); return; }
        if (J(n[id]) === J(a[id])) return;
        if (z[id] === undefined || n[id] === undefined) { konflikt.push({ pfad: [g, id], fremd: n[id] === undefined ? null : clone(n[id]) }); return; }
        var en = enMischen((a[id] || {}).en, n[id].en, z[id].en);
        z[id] = objekt(a[id], n[id], z[id], [g, id], ["en", "_desc_orig"]);
        if (en) z[id].en = en; else delete z[id].en;
      });
    });
    function liste(a, n, z, g) {   // Listen mit id (Meldungen, Stellen)
      var A = {}, N = {}, Z = {}; (a || []).forEach(function (x) { A[x.id] = x; }); (n || []).forEach(function (x) { N[x.id] = x; }); (z || []).forEach(function (x) { Z[x.id] = x; });
      var reihe = (J((z || []).map(function (x) { return x.id; })) === J((a || []).map(function (x) { return x.id; })) ? (n || []) : (z || [])).map(function (x) { return x.id; });
      Object.keys(N).forEach(function (id) { if (reihe.indexOf(id) < 0 && !(id in A)) reihe.push(id); });
      var out = [];
      Object.keys(Object.assign({}, A, N, Z)).forEach(function (id) { if (reihe.indexOf(id) < 0) reihe.push(id); });
      reihe.forEach(function (id) {
        var w = drei(A[id], N[id], Z[id], function () { konflikt.push({ pfad: [g, id], fremd: N[id] === undefined ? null : clone(N[id]) }); });
        if (w !== undefined) out.push(clone(w));
      });
      return out;
    }
    var stdA = aktStd();
    if (alt.aktuell || neu.aktuell || ziel.aktuell) ziel.aktuell = liste(alt.aktuell || stdA, neu.aktuell || stdA, ziel.aktuell || stdA, "aktuell");
    if (alt.stellen || neu.stellen || ziel.stellen) {
      var sa = alt.stellen || {}, sn = neu.stellen || {}, sz = ziel.stellen || {}, std = clone(STD.stellen || []);
      ziel.stellen = { liste: liste(sa.liste || std, sn.liste || std, sz.liste || std, "stellen"),
        lehre: drei(sa.lehre, sn.lehre, sz.lehre, function () { konflikt.push({ pfad: ["lehre"], fremd: clone(sn.lehre || null) }); }) };
      if (!ziel.stellen.lehre) delete ziel.stellen.lehre;
    }
    ["startseite", "seiten", "buero", "en_texte", "en_hand"].forEach(function (g) { ziel[g] = objekt(alt[g], neu[g], ziel[g], [g], /^en_/.test(g) ? Object.keys(Object.assign({}, neu[g], ziel[g])) : null); if (/^en_/.test(g) && !Object.keys(ziel[g]).length && !neu[g]) delete ziel[g]; });
    return konflikt;
  }
  var KONF = (function () { try { return JSON.parse(localStorage.getItem("apb-cms-konflikte") || "[]"); } catch (e) { return []; } })();
  function konflikteSpeichern() { try { localStorage.setItem("apb-cms-konflikte", JSON.stringify(KONF)); } catch (e) {} }
  function konflikteDazu(k) {
    k.forEach(function (x) { KONF = KONF.filter(function (y) { return JSON.stringify(y.pfad) !== JSON.stringify(x.pfad); }); KONF.push(x); }); konflikteSpeichern();
  }
  function konfliktText(x) {
    var p = x.pfad, g = p[0];
    if (g === "projekte" || g === "neu") return { name: (wert(p[1], "name") || p[1]), t: p[2] ? "«" + (FELDNAME[p[2]] || p[2]) + "» wurde inzwischen auch von jemand anderem geändert." : "wurde inzwischen von jemand anderem geändert oder entfernt.", tab: "projekte", sel: p[1] };
    if (g === "aktuell") { var n = akt().filter(function (y) { return y.id === p[1]; })[0] || x.fremd || {}; return { name: n.titel || "Meldung", t: "wurde inzwischen auch von jemand anderem geändert.", tab: "aktuell", sel: p[1] }; }
    if (g === "stellen") { var j = stl().liste.filter(function (y) { return y.id === p[1]; })[0] || x.fremd || {}; return { name: j.label || "Stelle", t: "wurde inzwischen auch von jemand anderem geändert.", tab: "stellen", sel: p[1] }; }
    if (g === "lehre") return { name: "Lehrstelle", t: "wurde inzwischen auch von jemand anderem geändert.", tab: "stellen", sel: "__lehre" };
    if (g === "buero") return { name: "Büro", t: "«" + ({ team: "Team", kontakt: "Kontakt" }[p[1]] || p[1]) + "» wurde inzwischen auch von jemand anderem geändert.", tab: "buero" };
    return { name: g === "startseite" ? "Startseite" : g === "seiten" ? "Startseiten-Blöcke" : "Englisch", t: "«" + (FELDNAME[p[1]] || p[1]) + "» wurde inzwischen auch von jemand anderem geändert.", tab: /^en_/.test(g) ? "veroeffentlichen" : "startseite" };
  }
  function konfliktLoesen(i, fremdNehmen) {
    var x = KONF[i]; if (!x) return;
    if (fremdNehmen) {
      var p = x.pfad, g = p[0], f = x.fremd === null ? undefined : clone(x.fremd);
      if (g === "projekte" || g === "neu") { if (p.length === 2) { if (f === undefined) delete DRAFT[g][p[1]]; else DRAFT[g][p[1]] = f; } else { var o = DRAFT[g][p[1]] = DRAFT[g][p[1]] || {}; if (f === undefined) delete o[p[2]]; else o[p[2]] = f; } }
      else if (g === "aktuell") { var a = akt().filter(function (y) { return y.id !== p[1]; }); if (f) a.push(f); DRAFT.aktuell = aktSort(a); }
      else if (g === "stellen") { var s2 = stl(), k = s2.liste.map(function (y) { return y.id; }).indexOf(p[1]); if (k > -1) { if (f) s2.liste[k] = f; else s2.liste.splice(k, 1); } else if (f) s2.liste.push(f); DRAFT.stellen = s2; }
      else if (g === "lehre") { var s3 = stl(); s3.lehre = f || clone(STD.lehre); DRAFT.stellen = s3; }
      else { DRAFT[g] = DRAFT[g] || {}; if (f === undefined) delete DRAFT[g][p[1]]; else DRAFT[g][p[1]] = f; }
    }
    KONF.splice(i, 1); konflikteSpeichern(); speichern(); pubTab();
  }
  function laden() {
    return fetch("assets/data/cms.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (j) {
      PUB = Object.assign({ projekte: {}, neu: {}, startseite: {}, seiten: {} }, j);
      var lokal = null, basis = null; try { lokal = JSON.parse(localStorage.getItem(KEY) || "null"); basis = JSON.parse(localStorage.getItem(KEY + "-basis") || "null"); } catch (e) {}
      DRAFT = lokal || clone(PUB);
      ["projekte", "neu", "startseite", "seiten"].forEach(function (k) { if (!DRAFT[k]) DRAFT[k] = {}; });
      if (lokal && basis && JSON.stringify(basis) !== JSON.stringify(PUB)) {
        var k = nachfuehren(basis, PUB, DRAFT); konflikteDazu(k);
        speichern(); setTimeout(function () { meldung(k.length ? "Inzwischen hat jemand anderes Dinge geändert, die Sie auch bearbeitet haben. Bitte unter «Veröffentlichen → Prüfung» entscheiden, welche Fassung gilt." : "Ihr Entwurf wurde auf den neuesten veröffentlichten Stand nachgeführt.", !!k.length); }, 300);
      }
      if (lokal) enUebernehmen(PUB, DRAFT);
      basisMerken();
      return dateienLaden();
    });
  }
  function istNeu(id) { return !!(DRAFT.neu || {})[id]; }
  function ov(id, anlegen) { var t = istNeu(id) ? DRAFT.neu : DRAFT.projekte; if (!t[id] && anlegen) t[id] = {}; return t[id] || {}; }
  // Effektiver Wert eines Projekts: veröffentlichte Daten (window.APB) + Entwurf
  function basisBilder(p) {
    if (p.files) return p.files.map(function (f, i) { return { src: f, cap: (p.cap || {})[i + 1] || "", dim: (p.img || [])[i] }; });
    var b = p.base || "assets/img/projects/" + p.id + "/";
    return (p.img || []).map(function (d, i) { return { src: b + String(i + 1).padStart(2, "0"), cap: (p.cap || {})[i + 1] || "", dim: d }; });
  }
  function basisPlaene(p) {
    if (p.planfiles) return p.planfiles.map(function (f, i) { return { src: f, cap: (p.plans || [])[i] || "" }; });
    return (p.plans || []).map(function (c, i) { return { src: (p.base || "") + "plan-" + String(i + 1).padStart(2, "0"), cap: c }; });
  }
  function wert(id, k) {
    var o = ov(id), p = byId[id] || {};
    if (k in o) return o[k];
    if (k === "bilder") return basisBilder(p);
    if (k === "plaene") return basisPlaene(p);
    if (k === "quellen") return p.quellen || [];
    if (k === "en") return {};
    if (k === "geo") return p.geo || null;
    return p[k];
  }
  function setze(id, k, v) {
    var o = ov(id, true);
    if (k === "desc" && !("desc" in o) && !istNeu(id)) o._desc_orig = clone((byId[id] || {}).desc || []);   // für die Übersetzung: was war schon geprüft?
    o[k] = v; speichern();
  }
  function alleIds() {
    var ids = Object.keys(DRAFT.neu || {}).concat(D.projects.map(function (p) { return p.id; }));
    return ids.filter(function (x, i) { return ids.indexOf(x) === i; });
  }
  function geaendert(id) { var a = (DRAFT.projekte || {})[id] || (DRAFT.neu || {})[id], b = (PUB.projekte || {})[id] || (PUB.neu || {})[id]; return JSON.stringify(a || null) !== JSON.stringify(b || null); }
  function anzahlAenderungen() {
    var n = alleIds().filter(geaendert).length;
    if (JSON.stringify(DRAFT.startseite || {}) !== JSON.stringify(PUB.startseite || {})) n++;
    if (JSON.stringify(DRAFT.seiten || {}) !== JSON.stringify(PUB.seiten || {})) n++;
    return n + bereicheGeaendert().length;
  }
  // Meldungen, Stellen, Englisch dazu: je eine Änderung
  function bereicheGeaendert() {
    var J = JSON.stringify;
    return [["aktuell", "Aktuell", "Meldungen"], ["stellen", "Stellen", "Stellen und Lehrstelle"], ["buero", "Büro", "Team und Kontakt"], ["en_texte", "Englisch", "Korrekturen bei Meldungen, Stellen, Team"]].filter(function (b) { return J(DRAFT[b[0]] || null) !== J(PUB[b[0]] || null); });
  }
  function bildUrl(src, klein, plan) {
    if (window.APB_BLOB[src]) return window.APB_BLOB[src];
    if (plan) return src + (klein ? "-s" : "") + ".webp";
    return src + (klein ? "-s.webp" : ".jpg");
  }

  /* ---------- Gerüst ---------- */
  root.innerHTML =
    '<div class="cms-bar"><nav class="cms-tabs" role="tablist">' +
    [["projekte", "Projekte"], ["medien", "Medien"], ["startseite", "Startseite"], ["aktuell", "Aktuell"], ["stellen", "Stellen"], ["buero", "Büro"], ["veroeffentlichen", "Veröffentlichen"]].map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '">' + t[1] + "</button>"; }).join("") +
    '</nav><span class="cms-status" aria-live="polite"></span><button type="button" class="cms-btn ghost" data-cms-out>Abmelden</button></div>' +
    '<div class="cms-testband" role="note" hidden></div><div class="cms-lauf" role="status" aria-live="polite" hidden></div><div class="cms-meldung" role="status" hidden></div><div class="cms-body" role="tabpanel"></div>';
  var body = $(".cms-body", root);
  // Bedienelemente ohne sichtbare Beschriftung bekommen einen Namen für Bildschirmleser (nach jedem Neuzeichnen)
  var SYM = { "←": "nach vorne", "→": "nach hinten", "↑": "nach oben", "↓": "nach unten", "✕": "Entfernen" };
  function beschriften() {
    $$("input, textarea, select, button", root).forEach(function (e) {
      if (e.getAttribute("aria-label") || e.title || (e.labels && e.labels.length)) return;
      var t = e.tagName === "BUTTON" ? e.textContent.trim() : "", n = SYM[t] || (e.dataset.abs != null ? "Absatz " + (+e.dataset.abs + 1) : "") || (!t && (e.placeholder || (e.tagName === "SELECT" && e.options[0] ? e.options[0].textContent.replace(/^\+\s*/, "") : "")));
      if (n) e.setAttribute("aria-label", n);
    });
  }
  // Prüfung beim Verlassen eines Pflichtfelds: Hinweis direkt am Feld
  root.addEventListener("focusout", function (e) {
    var f = e.target; if (!f.dataset || !f.dataset.pflicht) return;
    var leer = !f.value.trim(), m = f.parentNode.querySelector(".cms-feldfehler.pf");
    f.classList.toggle("fehlt", leer); f.setAttribute("aria-invalid", leer);
    if (leer && !m) { m = document.createElement("p"); m.className = "cms-feldfehler pf"; m.id = "pf-" + Date.now(); m.textContent = f.dataset.pflicht + " darf nicht leer sein – bitte ausfüllen."; f.insertAdjacentElement("afterend", m); f.setAttribute("aria-describedby", m.id); }
    else if (!leer && m) { m.remove(); f.removeAttribute("aria-describedby"); }
  });
  new MutationObserver(function () { clearTimeout(beschriften.t); beschriften.t = setTimeout(beschriften, 0); }).observe(root, { childList: true, subtree: true });
  $$(".cms-tabs button", root).forEach(function (b) { b.addEventListener("click", function () { tab = b.dataset.tab; zeichnen(); }); });
  $(".cms-tabs", root).addEventListener("keydown", function (e) {
    var bs = $$(".cms-tabs button", root), i = bs.indexOf(document.activeElement), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: bs.length - 1 }[e.key];
    if (i < 0 || n === undefined) return; e.preventDefault(); n = (n + bs.length) % bs.length; bs[n].focus(); bs[n].click();
  });
  function status() {
    var n = anzahlAenderungen(), u = Object.keys(UPL).length;
    $(".cms-status", root).innerHTML = n ? "<b>" + n + "</b> " + (n === 1 ? "Änderung" : "Änderungen") + (u ? " · " + u + " neue Datei" + (u > 1 ? "en" : "") : "") + " im Entwurf" : "Alles veröffentlicht";
    $(".cms-status", root).classList.toggle("offen", !!n);
    var t = $(".cms-testband", root); t.hidden = !testmodus(); t.textContent = testmodus() ? "Testmodus – Veröffentlichen geht auf «" + ziel() + "», nicht auf die Website" : "";
  }
  var mt = null;
  function meldung(t, fehler) { var m = $(".cms-meldung", root); m.textContent = t; m.hidden = false; m.classList.toggle("fehler", !!fehler); clearTimeout(mt); mt = setTimeout(function () { m.hidden = true; }, fehler ? 9000 : 4000); }
  var pubLaeuft = false;
  window.addEventListener("beforeunload", function (e) { tippenSichern(); if (pubLaeuft || Object.keys(UPL).length && !window.indexedDB) { e.preventDefault(); e.returnValue = ""; } });
  // Texte schon beim Tippen sichern (nicht erst beim Verlassen des Feldes)
  var tippT = null, tippEl = null;
  function tippenSichern() { if (tippEl) { clearTimeout(tippT); var t = tippEl; tippEl = null; if (t.isConnected) t.dispatchEvent(new Event("change")); } }
  document.addEventListener("change", function (e) { if (e.isTrusted && e.target === tippEl) { clearTimeout(tippT); tippEl = null; } }, true);
  document.addEventListener("input", function (e) {
    var t = e.target; if (!t.closest(".cms, .cms-dlg") || !t.matches("textarea, input:not([type]), input[type=text], input[type=number]") || t.matches("[data-tok], [data-geo-q]")) return;
    if (tippEl && tippEl !== t) tippenSichern(); tippEl = t; clearTimeout(tippT); tippT = setTimeout(tippenSichern, 700);
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) tippenSichern(); });
  document.addEventListener("keydown", function (e) {
    var d = $$(".cms-dlg").pop(); if (!d) return;
    if (e.key === "Tab") {
      var f = $$('button:not([disabled]):not([hidden]), [href], input:not([disabled]):not([type="hidden"]), select, textarea, iframe, [tabindex]:not([tabindex="-1"])', d).filter(function (x) { return x.offsetParent !== null || x.tagName === "IFRAME"; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (!d.contains(document.activeElement)) { e.preventDefault(); a.focus(); }
      else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      return;
    }
    if (e.key !== "Escape") return;
    var x = $("[data-abbr], .cms-dlg-x", d); if (x) { e.preventDefault(); x.click(); }
  });
  // Vorschau Desktop/Handy: die echte Seite mit dem Entwurf (?cms=1) in einem verkleinerten Rahmen
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-vorschau]"); if (b) { tippenSichern(); vorschau(b.dataset.vorschau, b); } });
  function vorschau(url, zurueck) {
    var d = document.createElement("div"); d.className = "cms-dlg cms-vs"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Vorschau");
    d.innerHTML = '<div class="cms-vs-kopf"><b>Vorschau – Entwurf, noch nicht veröffentlicht</b><div class="cms-seg" role="group" aria-label="Bildschirm"><button type="button" data-w="1280" aria-pressed="true">Desktop</button><button type="button" data-w="375" aria-pressed="false">Handy</button></div>' +
      '<a class="cms-btn ghost" href="' + esc(url) + '" target="_blank" rel="noopener">In neuem Tab ↗</a><button type="button" class="cms-btn cms-dlg-x">Vorschau schliessen</button></div><div class="cms-vs-buehne"><div class="cms-vs-rahmen"><iframe title="Vorschau der Seite" src="' + esc(url) + '"></iframe></div></div>';
    document.body.appendChild(d);
    var bu = $(".cms-vs-buehne", d), ra = $(".cms-vs-rahmen", d), fr = $("iframe", d), w = 1280;
    function passen() { var f = Math.min(1, (bu.clientWidth - 24) / w), h = w === 375 ? 780 : (bu.clientHeight - 24) / f; ra.style.width = w * f + "px"; ra.style.height = h * f + "px"; fr.style.width = w + "px"; fr.style.height = h + "px"; fr.style.transform = "scale(" + f + ")"; }
    $$("[data-w]", d).forEach(function (b) { b.addEventListener("click", function () { w = +b.dataset.w; $$("[data-w]", d).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); passen(); }); });
    function zu() { window.removeEventListener("resize", passen); d.remove(); if (zurueck && zurueck.isConnected) zurueck.focus(); }
    $(".cms-dlg-x", d).addEventListener("click", zu);
    window.addEventListener("resize", passen); passen(); $(".cms-dlg-x", d).focus();
  }
  function zeichnen() {
    $$(".cms-tabs button", root).forEach(function (b) { b.setAttribute("aria-selected", b.dataset.tab === tab); b.tabIndex = b.dataset.tab === tab ? 0 : -1; });
    ({ projekte: projekteTab, medien: medienTab, startseite: startTab, aktuell: aktuellTab, stellen: stellenTab, buero: bueroTab, veroeffentlichen: pubTab })[tab]();
    status();
  }

  /* ---------- Ziehen zum Sortieren (Maus und Touch über Pfeile) ---------- */
  function sortierbar(liste, onOrder) {
    var drag = null;
    $$("[data-i]", liste).forEach(function (it) {
      if (it.dataset.fest) return;
      it.draggable = true;
      it.addEventListener("dragstart", function (e) { drag = it; it.classList.add("ziehen"); e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", it.dataset.i); } catch (x) {} });
      it.addEventListener("dragend", function () { it.classList.remove("ziehen"); drag = null; });
      it.addEventListener("dragover", function (e) {
        if (!drag || drag === it || it.dataset.fest) return; e.preventDefault();
        var r = it.getBoundingClientRect(), nach = liste.classList.contains("raster") ? (e.clientX > r.left + r.width / 2) : (e.clientY > r.top + r.height / 2);
        liste.insertBefore(drag, nach ? it.nextSibling : it);
      });
    });
    liste.ondragover = function (e) { if (drag) e.preventDefault(); };
    liste.ondrop = function (e) { e.preventDefault(); onOrder($$("[data-i]", liste).map(function (x) { return +x.dataset.i; })); };
    liste.onclick = function (e) {
      var b = e.target.closest("[data-schieb]"); if (!b) return;
      var it = b.closest("[data-i]"), r = $$("[data-i]", liste).map(function (x) { return +x.dataset.i; }), i = r.indexOf(+it.dataset.i), j = i + (+b.dataset.schieb);
      if (j < 0 || j >= r.length) return; var t = r[i]; r[i] = r[j]; r[j] = t; onOrder(r);
    };
  }
  function umordnen(arr, ord) { return ord.map(function (i) { return arr[i]; }); }
  // Englisch zu Listen-Einträgen (z. B. «desc.3.1», «alt.2») beim Umsortieren/Löschen mitnehmen; ord[neu] = alt
  function enMit(id, praefixe, ord) {
    var e = wert(id, "en"); if (!e || !Object.keys(e).length) return;
    var n = {};
    function neu(k) { var t = k.split("."); if (praefixe.indexOf(t[0]) < 0 || t.length < 2) return k; var j = ord.indexOf(+t[1]); if (j < 0) return null; t[1] = j; return t.join("."); }
    function um(o) { var r = {}; Object.keys(o).forEach(function (k) { var m = neu(k); if (m) r[m] = o[k]; }); return r; }
    Object.keys(e).forEach(function (k) { if (k[0] === "_") n[k] = k === "_quelle" || k === "_hand" ? um(e[k]) : e[k]; else { var m = neu(k); if (m) n[m] = e[k]; } });
    setze(id, "en", n);
  }

  /* ================= Projekte ================= */
  var listeQ = "", listeF = "alle";
  function projekteTab() {
    body.innerHTML = '<div class="cms-split"><aside class="cms-liste"><div class="cms-liste-kopf"><input type="search" class="cms-in" placeholder="Projekt suchen …" value="' + esc(listeQ) + '">' +
      '<select class="cms-in cms-lf"><option value="alle">Alle</option><option value="geaendert">Geändert</option><option value="neu">Neu</option><option value="aus">Ausgeblendet</option></select>' +
      '<button type="button" class="cms-btn" data-neu>+ Neues Projekt</button></div><ul></ul></aside><section class="cms-edit"></section></div>';
    $(".cms-lf", body).value = listeF;
    $("input", body).addEventListener("input", function (e) { listeQ = e.target.value; liste(); });
    $(".cms-lf", body).addEventListener("change", function (e) { listeF = e.target.value; liste(); });
    $("[data-neu]", body).addEventListener("click", neuesProjekt);
    liste(); if (aktuell && alleIds().indexOf(aktuell) > -1) editor(aktuell); else $(".cms-edit", body).innerHTML = '<p class="cms-leer">Projekt ' + (innerWidth <= 900 ? "oben" : "links") + ' auswählen oder ein neues anlegen.</p>';
  }
  function liste() {
    var q = listeQ.toLowerCase();
    var ids = alleIds().filter(function (id) {
      var t = (id + " " + wert(id, "name") + " " + wert(id, "ort")).toLowerCase();
      if (q && t.indexOf(q) < 0) return false;
      if (listeF === "geaendert" && !geaendert(id)) return false;
      if (listeF === "neu" && !istNeu(id)) return false;
      if (listeF === "aus" && !ov(id).versteckt) return false;
      return true;
    });
    $(".cms-liste ul", body).innerHTML = ids.map(function (id) {
      var b = wert(id, "bilder").filter(function (x) { return !x.aus; })[0];
      return '<li><button type="button" data-id="' + esc(id) + '" aria-current="' + (id === aktuell) + '">' + (b ? '<img src="' + esc(bildUrl(b.src, true)) + '" alt="" loading="lazy">' : '<span class="cms-noimg"></span>') +
        "<span><b>" + esc(wert(id, "name")) + "</b><small>" + esc(id) + " · " + esc(wert(id, "ort") || "") + (wert(id, "year") ? " · " + wert(id, "year") : "") + "</small></span>" +
        (istNeu(id) ? '<i class="tag neu">neu</i>' : geaendert(id) ? '<i class="tag">geändert</i>' : "") + (ov(id).versteckt ? '<i class="tag aus">aus</i>' : "") + "</button></li>";
    }).join("") || '<li class="cms-leer">Keine Projekte gefunden.</li>';
    $$(".cms-liste ul button", body).forEach(function (b) { b.addEventListener("click", function () { aktuell = b.dataset.id; liste(); editor(aktuell); }); });
  }
  function neuesProjekt() {
    var nr = prompt("Projektnummer und Kürzel, z. B. «352-mfh» (Nummer aus der Projektliste von apb):", "");
    if (!nr) return; nr = nr.trim().toLowerCase().replace(/\s+/g, "-");
    if (!/^\d{3}(-\d+)?-[a-z0-9]{2,6}$/.test(nr)) { meldung("Bitte im Format «352-mfh» eingeben (3 Ziffern, Bindestrich, Kürzel).", true); return; }
    if (alleIds().indexOf(nr) > -1) { meldung("Diese Projekt-ID gibt es schon.", true); return; }
    DRAFT.neu[nr] = { nr: nr.split("-")[0], name: "Neues Projekt", ort: "", sub: "", text: "", status: "Realisiert", cats: [], facts: [["Bauherr", ""], ["Fertigstellung", ""]], bilder: [], plaene: [] };
    speichern(); aktuell = nr; listeF = "alle"; projekteTab();
    meldung("Neues Projekt angelegt. Ohne Bilder wird es nicht veröffentlicht.");
  }

  function editor(id) {
    var box = $(".cms-edit", body), o = ov(id), p = byId[id] || {};
    var cats = wert(id, "cats") || [], en = wert(id, "en") || {}, geo = wert(id, "geo");
    box.innerHTML =
      '<div class="cms-ed-kopf"><div><span class="eyebrow">' + (istNeu(id) ? "Neues Projekt" : "Projekt") + " " + esc(id) + '</span><h2>' + esc(wert(id, "name")) + ' <span>' + esc(wert(id, "ort") || "") + "</span></h2></div>" +
      '<div class="cms-ed-aktion"><button type="button" class="cms-btn ghost" data-vorschau="projekt.html?p=' + esc(encodeURIComponent(id)) + '&amp;cms=1">Vorschau</button>' +
      (geaendert(id) ? '<button type="button" class="cms-btn ghost" data-verwerfen>Änderungen verwerfen</button>' : "") + (istNeu(id) ? '<button type="button" class="cms-btn ghost gefahr" data-loeschen>Projekt löschen</button>' : "") + "</div></div>" +
      sek("Grunddaten", '<div class="cms-grid">' +
        feld("Name", '<input class="cms-in" data-pflicht="Der Name" data-k="name" value="' + esc(wert(id, "name")) + '">') + feld("Ort", '<input class="cms-in" data-k="ort" value="' + esc(wert(id, "ort") || "") + '">') +
        feld("Untertitel (eine Zeile)", '<input class="cms-in" data-k="sub" value="' + esc(wert(id, "sub") || "") + '">', 2) +
        feld("Kurztext (Einleitung, 1–3 Sätze)", '<textarea class="cms-in" rows="3" data-k="text">' + esc(wert(id, "text") || "") + "</textarea>", 2) +
        feld("Jahr (Fertigstellung)", '<input class="cms-in" type="number" min="1980" max="2040" data-k="year" value="' + esc(wert(id, "year") || "") + '">') +
        feld("Status", '<select class="cms-in" data-k="status">' + STATUS.map(function (s) { return "<option" + (s === wert(id, "status") ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select>") +
        feld("Kategorien", '<div class="cms-chips">' + D.cats.map(function (c) { return '<button type="button" class="cms-chip" data-cat="' + c[0] + '" aria-pressed="' + (cats.indexOf(c[0]) > -1) + '">' + esc(c[1]) + "</button>"; }).join("") + "</div>", 2) +
        feld("Sichtbarkeit", '<label class="cms-chk"><input type="checkbox" data-k="sel"' + (wert(id, "sel") ? " checked" : "") + '> In «Auswahl» zeigen</label><label class="cms-chk"><input type="checkbox" data-k="versteckt"' + (o.versteckt ? " checked" : "") + "> Projekt auf der Website ausblenden</label>", 2) +
        "</div>") +
      sek("Fotos", '<p class="cms-hilfe">Ziehen zum Sortieren – das erste sichtbare Bild ist das Titelbild. Bildunterschrift nur bei Innenaufnahmen (Raum benennen). Neue Fotos werden zugeschnitten (3:2 quer oder 4:5 hoch); beim Veröffentlichen entstehen automatisch platzsparende Fassungen für Bildschirm und Handy (WebP).</p><details class="cms-hilfe"><summary>Bildbeschreibung (Alt-Text) – wozu?</summary>Blinde Menschen hören diesen Text vorgelesen, Google liest ihn auch. Ein Satz, was zu sehen ist – nicht «Bild von …». Beispiele: «Treppenhaus mit Oberlicht, Blick nach oben», «Westfassade mit Holzschalung im Abendlicht». Bei neuen Fotos Pflicht; ohne Beschreibung nennt die Seite Projektname und Bildnummer.</details><ul class="cms-bilder raster"></ul>' +
        '<label class="cms-drop"><input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden data-upload="foto"><b>Fotos hinzufügen</b><span>hierher ziehen oder klicken</span></label>') +
      sek("Pläne", '<p class="cms-hilfe">Pläne werden nie zugeschnitten. Auswahl: Situation, 1–2 Grundrisse, 1–2 Schnitte, 1–2 Ansichten – ohne Planbeschriftung.</p><ul class="cms-plaene raster"></ul>' +
        '<label class="cms-drop"><input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden data-upload="plan"><b>Pläne hinzufügen</b><span>als Bild (JPG/PNG), hierher ziehen oder klicken</span></label>') +
      sek("Fakten", '<p class="cms-hilfe">Erscheinen rechts auf der Projektseite, auf den Themenseiten und für Suchmaschinen. Nur Angaben aus dem Datenblatt bzw. geprüfte Werte.</p><ul class="cms-zeilen" data-liste="facts"></ul><button type="button" class="cms-btn ghost" data-plus="facts">+ Zeile</button>') +
      sek("Projektbeschrieb", '<ul class="cms-zeilen gross" data-liste="desc"></ul><button type="button" class="cms-btn ghost" data-plus="desc">+ Abschnitt</button>') +
      sek("Nachweise (Links auf fremde Quellen)", '<p class="cms-hilfe">Z. B. Projektseite der Gemeinde, Wettbewerbsbericht, Presseartikel. Nur https-Adressen.</p><ul class="cms-zeilen" data-liste="quellen"></ul><button type="button" class="cms-btn ghost" data-plus="quellen">+ Quelle</button>') +
      sek("Beteiligte", '<p class="cms-hilfe">Erscheinen unten auf der Projektseite. Projektleitung: Rolle «Projektleitung», dazu der Name der Person bei apb. Firmen mit Ort schreiben (z. B. «Muster Ingenieure AG, Uster») – bekannte Firmen werden automatisch verlinkt.</p><ul class="cms-zeilen" data-liste="team"></ul><button type="button" class="cms-btn ghost" data-plus="team">+ Beteiligte</button>') +
      sek("Standort", '<div class="cms-karte" role="application" aria-label="Karte: Klicken oder Nadel ziehen setzt den Standort"></div><p class="cms-hilfe">In die Karte klicken oder die Nadel ziehen. Oder die Adresse suchen:</p><div class="cms-grid">' + feld("Adresse suchen", '<div class="cms-reihe"><input class="cms-in" data-geo-q placeholder="Strasse Nr, Ort" value="' + esc((wert(id, "facts") || []).filter(function (f) { return f[0] === "Adresse"; }).map(function (f) { return f[1]; })[0] || "") + '"><button type="button" class="cms-btn ghost" data-geo-such>Suchen</button></div><ul class="cms-geo-tr"></ul>', 2) +
        feld("Koordinaten", '<span class="cms-geo">' + (geo ? geo[0].toFixed(5) + ", " + geo[1].toFixed(5) : "noch keine") + "</span>", 2) + "</div>") +
      sek("Suchmaschinen (Google)", seoHTML(id)) +
      sek("Englisch", '<div class="cms-en-box">' + enHTML(id, en) + "</div>");
    // Grunddaten
    $$("[data-k]", box).forEach(function (inp) {
      inp.addEventListener("change", function () {
        var k = inp.dataset.k, v = inp.type === "checkbox" ? inp.checked : inp.value;
        if (k === "year") v = v ? +v : null;
        if (k === "versteckt") { if (v) setze(id, k, true); else { delete ov(id, true).versteckt; speichern(); } } else setze(id, k, v);
        if (k === "name" || k === "ort") $("h2", box).innerHTML = esc(wert(id, "name")) + " <span>" + esc(wert(id, "ort") || "") + "</span>";
        liste();
      });
    });
    $$(".cms-chip", box).forEach(function (b) { b.addEventListener("click", function () { var c = (wert(id, "cats") || []).slice(), i = c.indexOf(b.dataset.cat); if (i > -1) c.splice(i, 1); else c.push(b.dataset.cat); setze(id, "cats", c); b.setAttribute("aria-pressed", i < 0); }); });
    projektEnBinden(id, box);
    var lo = $("[data-loeschen]", box); if (lo) lo.addEventListener("click", function () {
      if (!confirm("Projekt «" + (wert(id, "name") || id) + "» löschen?\n\nEs verschwindet nach dem Veröffentlichen von der Website. Zurückholen geht über «Frühere Veröffentlichungen».")) return;
      delete DRAFT.neu[id]; aktuell = null; speichern(); projekteTab(); meldung("Projekt gelöscht (im Entwurf).");
    });
    var vw = $("[data-verwerfen]", box); if (vw) vw.addEventListener("click", function () {
      if (!confirm("Alle nicht veröffentlichten Änderungen an diesem Projekt verwerfen?")) return;
      var pub = (PUB.projekte || {})[id], pubN = (PUB.neu || {})[id];
      if (istNeu(id)) { if (pubN) DRAFT.neu[id] = clone(pubN); else { delete DRAFT.neu[id]; aktuell = null; } }
      else if (pub) DRAFT.projekte[id] = clone(pub); else delete DRAFT.projekte[id];
      speichern(); projekteTab();
    });
    bilderListe(id); planListe(id); zeilen(id, "facts"); zeilen(id, "desc"); zeilen(id, "quellen"); zeilen(id, "team"); karte(id, box); seoBinden(id, box);
    $$("[data-upload]", box).forEach(function (inp) {
      var drop = inp.closest(".cms-drop");
      inp.addEventListener("change", function () { hochladen(id, inp.dataset.upload, Array.prototype.slice.call(inp.files)); inp.value = ""; });
      drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.classList.add("ueber"); });
      drop.addEventListener("dragleave", function () { drop.classList.remove("ueber"); });
      drop.addEventListener("drop", function (e) { e.preventDefault(); drop.classList.remove("ueber"); hochladen(id, inp.dataset.upload, Array.prototype.slice.call(e.dataTransfer.files).filter(function (f) { return /^image\//.test(f.type); })); });
    });
    $("[data-geo-such]", box).addEventListener("click", function () { geoSuche(id, box); });
  }
  // Englisch: wird beim Veröffentlichen automatisch übersetzt (tools/cms_uebersetzen.py) und hier zur Kontrolle gezeigt
  function enHTML(id, en) {
    var q = en._quelle || {}, hand = en._hand || {}, zeilen = [];
    function z(schl, de, gross) {
      var h = hand[schl] === true, v = en[schl] || "", alt = v && q[schl] !== de, st;
      if (h && alt) st = '<span class="cms-en-st warn">Deutsch geändert – Englisch prüfen</span><span class="cms-mini"><button type="button" data-en-ok="' + esc(schl) + '" data-de="' + esc(de) + '">Englisch ist so richtig</button><button type="button" data-en-neu="' + esc(schl) + '">Neu übersetzen lassen</button></span>';
      else if (h) st = '<span class="cms-en-st hand">von Hand</span><span class="cms-mini"><button type="button" data-en-neu="' + esc(schl) + '">Neu übersetzen lassen</button></span>';
      else if (!v || alt) st = '<span class="cms-en-st offen">' + (v ? "Deutsch geändert – wird beim Veröffentlichen neu übersetzt" : "wird beim Veröffentlichen übersetzt") + "</span>";
      else st = '<span class="cms-en-st auto">Vorschlag (automatisch)</span>';
      var attr = ' class="cms-in" data-en="' + esc(schl) + '" data-de="' + esc(de) + '" aria-label="Englisch für: ' + esc(de.slice(0, 60)) + '" placeholder="' + (v ? "" : "leer lassen = automatisch übersetzen") + '"';
      zeilen.push('<div class="cms-en-z"><small>' + esc(de) + "</small>" + (gross ? "<textarea" + attr + ' rows="3">' + esc(v) + "</textarea>" : "<input" + attr + ' value="' + esc(v) + '">') + '<div class="cms-en-info">' + st + "</div></div>");
    }
    var o = ov(id);
    ["name", "sub", "text"].forEach(function (f) { if (f in o && o[f]) z(f, o[f], f === "text"); });
    // Listen: nur Einträge, die übersetzt werden oder schon eine CMS-Übersetzung haben – alles andere hat geprüftes Englisch
    var orig = {}; (o._desc_orig || []).forEach(function (d) { d.forEach(function (t) { if (t) orig[t] = 1; }); });
    function zl(schl, de, gross, neu) { if (de && (en[schl] || hand[schl] != null || neu)) z(schl, de, gross); }
    (o.desc || []).forEach(function (d, k) { zl("desc." + k + ".0", d[0], false, !orig[d[0]]); zl("desc." + k + ".1", d[1], true, !orig[d[1]]); });
    (o.facts || []).forEach(function (d, k) { zl("facts." + k + ".0", d[0]); zl("facts." + k + ".1", d[1]); });
    (o.bilder || []).forEach(function (b, k) { zl("cap." + k, b.cap); zl("alt." + k, b.alt, true, true); });
    (o.plaene || []).forEach(function (b, k) { zl("plan." + k, b.cap); });
    (o.team || []).forEach(function (d, k) { zl("team." + k + ".0", d[0]); });
    ["titel", "text"].forEach(function (f) { zl("seo." + f, (o.seo || {})[f], f === "text", true); });
    return '<p class="cms-hilfe">Englisch entsteht beim Veröffentlichen automatisch (DeepL mit eurem Glossar) und ist als «Vorschlag» markiert. Sie können jeden Vorschlag überschreiben – dann gilt «von Hand», und die automatische Übersetzung ersetzt ihn nie. Ändern Sie später den deutschen Text, werden Sie hier gebeten, das Englisch zu prüfen. Texte, die nicht im CMS geändert wurden, haben schon ihre geprüfte Übersetzung.</p>' +
      (zeilen.length ? '<div class="cms-en">' + zeilen.join("") + "</div>" : '<p class="cms-hilfe">Noch keine im CMS geänderten Texte.</p>');
  }
  function projektEnBinden(id, box) {
    $$("[data-en]", box).forEach(function (inp) { inp.addEventListener("change", function () {
      var e = clone(wert(id, "en") || {}), k = inp.dataset.en, v = inp.value.trim(); e._hand = e._hand || {}; e._quelle = e._quelle || {};
      if (v) { e[k] = v; e._hand[k] = true; e._quelle[k] = inp.dataset.de; } else { delete e[k]; delete e._quelle[k]; e._hand[k] = false; }
      setze(id, "en", e); enNeu(id, box);
    }); });
    $$("[data-en-ok]", box).forEach(function (b) { b.addEventListener("click", function () { var e = clone(wert(id, "en")); e._quelle[b.dataset.enOk] = b.dataset.de; setze(id, "en", e); enNeu(id, box); }); });
    $$("[data-en-neu]", box).forEach(function (b) { b.addEventListener("click", function () { var e = clone(wert(id, "en")), k = b.dataset.enNeu; delete e[k]; delete e._quelle[k]; e._hand = e._hand || {}; e._hand[k] = false; setze(id, "en", e); enNeu(id, box); }); });
  }
  function deVon(id, k) { var t = k.split("."), B = { cap: ["bilder", "cap"], alt: ["bilder", "alt"], plan: ["plaene", "cap"] }[t[0]], v = wert(id, B ? B[0] : t[0]); if (B) return ((v || [])[+t[1]] || {})[B[1]]; if (t[0] === "seo") return (v || {})[t[1]]; if (t.length === 1) return v; return ((v || [])[+t[1]] || [])[+t[2]]; }
  function enNeu(id, box) { var b = $(".cms-en-box", box); if (!b) return; b.innerHTML = enHTML(id, wert(id, "en") || {}); projektEnBinden(id, box); }
  // Englisch zusammenführen (a = gemeinsame Basis, s = neuerer Stand, t = eigener Entwurf): eigene Änderungen seit der Basis an
  // von Hand Übersetztem gewinnen, sonst gilt der neuere Stand mit den automatischen Übersetzungen.
  function enMischen(a, s, t) {
    if (!t) return s ? clone(s) : null;
    a = a || {}; var r = clone(s || {}), th = t._hand || {};
    if (t._bearbeitet && !t._hand) Object.keys(t).forEach(function (k) { if (k[0] !== "_" && t[k] !== r[k]) th[k] = true; });
    function zst(x, k) { return JSON.stringify([x[k], (x._quelle || {})[k], (x._hand || {})[k]]); }
    r._quelle = r._quelle || {}; r._hand = Object.assign({}, r._hand);
    Object.keys(th).forEach(function (k) {
      if (zst(t, k) === zst(a, k)) return;
      r._hand[k] = th[k];
      if (th[k]) { r[k] = t[k]; r._quelle[k] = (t._quelle || {})[k]; } else { delete r[k]; delete r._quelle[k]; }
    });
    if (!Object.keys(r._hand).length) delete r._hand;
    delete r._bearbeitet;
    return r;
  }
  function enUebernehmen(quelle, ziel) {
    ["projekte", "neu"].forEach(function (g) {
      Object.keys((quelle || {})[g] || {}).forEach(function (id) {
        var s = quelle[g][id].en, t = (ziel[g] || {})[id]; if (!s || !t) return;
        t.en = enMischen(s, s, t.en);
      });
    });
  }
  function sek(t, h) { return '<section class="cms-sek"><h3>' + t + "</h3>" + h + "</section>"; }
  function feld(l, h, breit) { return '<label class="cms-feld' + (breit ? " breit" : "") + '"><span>' + l + "</span>" + h + "</label>"; }

  function bilderListe(id) {
    var ul = $(".cms-bilder", body), b = wert(id, "bilder"), titel = b.findIndex(function (x) { return !x.aus; });
    ul.innerHTML = b.map(function (x, i) {
      return '<li data-i="' + i + '" class="' + (x.aus ? "aus" : "") + '"><div class="cms-thumb"><img src="' + esc(bildUrl(x.src, true)) + '" alt="" loading="lazy">' + (i === titel ? '<i class="tag">Titelbild</i>' : "") + (UPL[x.src + "-orig.jpg"] ? '<i class="tag neu">neu</i>' : "") + "</div>" +
        '<input class="cms-in" placeholder="Bildunterschrift (optional)" aria-label="Bildunterschrift Bild ' + (i + 1) + '" value="' + esc(x.cap || "") + '" data-cap="' + i + '">' +
        '<textarea class="cms-in cms-alt' + (UPL[x.src + "-orig.jpg"] && !(x.alt || "").trim() ? " fehlt" : "") + '" rows="2" placeholder="Was ist zu sehen?' + (UPL[x.src + "-orig.jpg"] ? " (Pflicht)" : "") + '" aria-label="Bildbeschreibung (Alt-Text) Bild ' + (i + 1) + '" data-alt="' + i + '">' + esc(x.alt || "") + "</textarea>" +
        '<div class="cms-mini"><button type="button" data-schieb="-1" title="nach vorne">←</button><button type="button" data-schieb="1" title="nach hinten">→</button><button type="button" data-crop="' + i + '">Zuschneiden</button><button type="button" data-aus="' + i + '">' + (x.aus ? "Einblenden" : "Ausblenden") + "</button></div></li>";
    }).join("") || '<li class="cms-leer">Noch keine Fotos.</li>';
    sortierbar(ul, function (ord) { enMit(id, ["cap", "alt"], ord); setze(id, "bilder", umordnen(wert(id, "bilder"), ord)); bilderListe(id); liste(); enNeu(id, body); });
    $$("[data-cap]", ul).forEach(function (inp) { inp.addEventListener("change", function () { var a = clone(wert(id, "bilder")); a[+inp.dataset.cap].cap = inp.value; setze(id, "bilder", a); }); });
    $$("[data-alt]", ul).forEach(function (inp) { inp.addEventListener("change", function () { var a = clone(wert(id, "bilder")), v = inp.value.trim(); if (v) a[+inp.dataset.alt].alt = v; else delete a[+inp.dataset.alt].alt; setze(id, "bilder", a); enNeu(id, body); inp.classList.toggle("fehlt", !v && !!UPL[a[+inp.dataset.alt].src + "-orig.jpg"]); }); });
    $$("[data-aus]", ul).forEach(function (bt) { bt.addEventListener("click", function () { var a = clone(wert(id, "bilder")), k = +bt.dataset.aus; if (a[k].aus) delete a[k].aus; else a[k].aus = true; setze(id, "bilder", a); bilderListe(id); }); });
    $$("[data-crop]", ul).forEach(function (bt) { bt.addEventListener("click", function () { var a = wert(id, "bilder"), k = +bt.dataset.crop; zuschneiden(bildUrl(a[k].src, false), function (blob, dim) { var s = neuerPfad(id, "foto"); ablegen(s, blob, "-orig.jpg"); var n = clone(wert(id, "bilder")); n[k] = { src: s, cap: n[k].cap, dim: dim }; setze(id, "bilder", n); bilderListe(id); liste(); }); }); });
  }
  var PLANARTEN = ["Situation", "Grundriss", "Schnitt", "Längsschnitt", "Querschnitt", "Ansicht", "Detail"];
  function planArt(cap) { cap = cap || ""; var w = cap.split(" ")[0]; return PLANARTEN.indexOf(w) > -1 ? [w, cap.slice(w.length).trim()] : ["", cap]; }
  function planListe(id) {
    var ul = $(".cms-plaene", body), b = wert(id, "plaene");
    ul.innerHTML = b.map(function (x, i) {
      return '<li data-i="' + i + '" class="plan ' + (x.aus ? "aus" : "") + '"><div class="cms-thumb plan"><img src="' + esc(bildUrl(x.src, true, true)) + '" alt="" loading="lazy"></div>' +
        '<div class="cms-reihe"><select class="cms-in" data-art="' + i + '" aria-label="Planart Plan ' + (i + 1) + '"><option value="">Planart wählen</option>' + PLANARTEN.map(function (a) { return "<option" + (planArt(x.cap)[0] === a ? " selected" : "") + ">" + a + "</option>"; }).join("") + "</select>" +
        '<input class="cms-in" placeholder="Zusatz, z. B. Erdgeschoss" aria-label="Zusatz zur Planart Plan ' + (i + 1) + '" value="' + esc(planArt(x.cap)[1]) + '" data-zusatz="' + i + '"></div>' +
        '<div class="cms-mini"><button type="button" data-schieb="-1">←</button><button type="button" data-schieb="1">→</button><button type="button" data-aus="' + i + '">' + (x.aus ? "Einblenden" : "Ausblenden") + "</button></div></li>";
    }).join("") || '<li class="cms-leer">Noch keine Pläne.</li>';
    sortierbar(ul, function (ord) { enMit(id, ["plan"], ord); setze(id, "plaene", umordnen(wert(id, "plaene"), ord)); planListe(id); enNeu(id, body); });
    $$("[data-art],[data-zusatz]", ul).forEach(function (inp) { inp.addEventListener("change", function () {
      var k = +(inp.dataset.art || inp.dataset.zusatz), li = inp.closest("li"), a = clone(wert(id, "plaene"));
      a[k].cap = [$("[data-art]", li).value, $("[data-zusatz]", li).value.trim()].filter(Boolean).join(" "); setze(id, "plaene", a);
    }); });
    $$("[data-aus]", ul).forEach(function (bt) { bt.addEventListener("click", function () { var a = clone(wert(id, "plaene")), k = +bt.dataset.aus; if (a[k].aus) delete a[k].aus; else a[k].aus = true; setze(id, "plaene", a); planListe(id); }); });
  }
  function zeilen(id, k) {
    var ul = $('[data-liste="' + k + '"]', body), a = wert(id, k) || [];
    var ph = { team: ["Rolle (z. B. Bauingenieur)", "Firma, Ort bzw. Name"], facts: ["Bezeichnung", "Wert"], desc: ["Titel (z. B. Situation)", "Text"], quellen: ["Bezeichnung (z. B. Gemeinde Uster: Projektseite)", "https://…"] }[k];
    ul.innerHTML = a.map(function (z, i) {
      return '<li data-i="' + i + '"><span class="cms-griff" title="Ziehen zum Sortieren">⋮⋮</span><input class="cms-in" ' + (k === "facts" ? 'list="cms-fakten" ' : k === "team" ? 'list="cms-rollen" ' : "") + 'placeholder="' + ph[0] + '" aria-label="' + ph[0].replace(/ \(.*/, "") + " " + (i + 1) + '" value="' + esc(z[0]) + '" data-z="0">' +
        (k === "desc" ? '<textarea class="cms-in" rows="4" placeholder="' + ph[1] + '" data-z="1">' + esc(z[1]) + "</textarea>" : '<input class="cms-in" placeholder="' + ph[1] + '" value="' + esc(z[1]) + '" data-z="1"' + (k === "quellen" ? ' type="url"' : "") + ">") +
        '<div class="cms-mini"><button type="button" data-schieb="-1">↑</button><button type="button" data-schieb="1">↓</button><button type="button" data-weg title="Entfernen">✕</button></div></li>';
    }).join("");
    sortierbar(ul, function (ord) { enMit(id, [k], ord); setze(id, k, umordnen(wert(id, k), ord)); zeilen(id, k); enNeu(id, body); });
    $$("li", ul).forEach(function (li) {
      var i = +li.dataset.i;
      $$("[data-z]", li).forEach(function (inp) { inp.addEventListener("change", function () {
        var n = clone(wert(id, k) || []);
        if (k === "quellen" && inp.dataset.z === "1" && inp.value && !/^https:\/\//.test(inp.value)) { meldung("Nachweise brauchen eine https-Adresse.", true); return; }
        n[i][+inp.dataset.z] = inp.value; setze(id, k, n);
      }); });
      $("[data-weg]", li).addEventListener("click", function () { var n = clone(wert(id, k) || []); enMit(id, [k], n.map(function (_, x) { return x; }).filter(function (x) { return x !== i; })); n.splice(i, 1); setze(id, k, n); zeilen(id, k); enNeu(id, body); });
    });
    var plus = $('[data-plus="' + k + '"]', body);
    plus.onclick = function () { var n = clone(wert(id, k) || []); n.push(["", ""]); setze(id, k, n); zeilen(id, k); var l = $$("li", ul); if (l.length) $("input,textarea", l[l.length - 1]).focus(); };
  }
  function geoSetzen(id, box, lat, lon, zentrieren) {
    var g = [Math.round(lat * 1e6) / 1e6, Math.round(lon * 1e6) / 1e6]; setze(id, "geo", g);
    $(".cms-geo", box).textContent = g[0].toFixed(5) + ", " + g[1].toFixed(5);
    if (box._nadel) { box._nadel.setLatLng(g).setOpacity(1); if (zentrieren) box._karte.setView(g, 17); }
  }
  var leafletLaden = null;
  function karte(id, box) {
    var el = $(".cms-karte", box);
    if (!leafletLaden) leafletLaden = new Promise(function (ok, nein) {
      if (window.L) return ok();
      var c = document.createElement("link"); c.rel = "stylesheet"; c.href = "assets/vendor/leaflet/leaflet.css"; document.head.appendChild(c);
      var sc = document.createElement("script"); sc.src = "assets/vendor/leaflet/leaflet.js"; sc.onload = ok; sc.onerror = nein; document.head.appendChild(sc);
    });
    leafletLaden.then(function () {
      if (!el.isConnected) return;
      var g = wert(id, "geo"), m = L.map(el, { scrollWheelZoom: false }).setView(g || [47.35, 8.72], g ? 16 : 11);
      L.tileLayer("https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/{z}/{x}/{y}.jpeg", { maxZoom: 19, maxNativeZoom: 18, attribution: "© swisstopo" }).addTo(m);
      var n = L.marker(g || [47.35, 8.72], { draggable: true, keyboard: true, title: "Standort – ziehen zum Verschieben" }).addTo(m);
      if (!g) n.setOpacity(0.4);
      box._karte = m; box._nadel = n;
      n.on("dragend", function () { var p = n.getLatLng(); geoSetzen(id, box, p.lat, p.lng); });
      m.on("click", function (e) { geoSetzen(id, box, e.latlng.lat, e.latlng.lng); });
    }, function () { el.innerHTML = '<p class="cms-hilfe">Karte nicht erreichbar – bitte die Adresssuche benutzen.</p>'; });
  }
  /* ---------- Suchmaschinen ---------- */
  function seoStd(id) { var t = wert(id, "text") || wert(id, "sub") || ""; return { titel: (wert(id, "name") || "") + ", " + (wert(id, "ort") || "") + " – apb architekten ag", text: t.length <= 158 ? t : t.slice(0, 155).replace(/\s+\S*$/, "") + " …" }; }
  function seoHTML(id) {
    var o = wert(id, "seo") || {}, std = seoStd(id), bi = wert(id, "bilder").filter(function (x) { return !x.aus; });
    return '<p class="cms-hilfe">So erscheint das Projekt bei Google. Leer lassen = automatisch aus Name, Ort und Kurztext. Titel bis etwa 60 Zeichen, Beschreibung 70–155 Zeichen – Längeres schneidet Google ab.</p>' +
      '<div class="cms-grid">' + feld('Titel <small class="cms-zahl" data-zahl="titel"></small>', '<input class="cms-in" data-seo="titel" maxlength="90" placeholder="' + esc(std.titel) + '" value="' + esc(o.titel || "") + '">', 2) +
      feld('Beschreibung <small class="cms-zahl" data-zahl="text"></small>', '<textarea class="cms-in" rows="3" data-seo="text" maxlength="300" placeholder="' + esc(std.text) + '">' + esc(o.text || "") + "</textarea>", 2) + "</div>" +
      '<div class="cms-g" aria-label="Google-Vorschau"><span class="cms-g-url">dominik-mettler.github.io › Website-apb › projekte</span><b class="cms-g-titel"></b><span class="cms-g-text"></span></div>' +
      '<fieldset class="cms-seo-bild"><legend>Vorschaubild (beim Teilen, z. B. in WhatsApp oder LinkedIn)</legend>' + bi.map(function (x, i) {
        return '<label><input type="radio" name="seo-bild" value="' + esc(x.src) + '"' + ((o.bild ? o.bild === x.src : i === 0) ? " checked" : "") + '><img src="' + esc(bildUrl(x.src, true)) + '" alt="Bild ' + (i + 1) + '"></label>';
      }).join("") + "</fieldset>";
  }
  function seoBinden(id, box) {
    function zahl(k, n) { var z = k === "titel" ? [30, 60] : [70, 155], el = $('[data-zahl="' + k + '"]', box); el.textContent = n + " Zeichen" + (n > z[1] ? " – zu lang" : n < z[0] ? " – eher kurz" : ""); el.className = "cms-zahl" + (n > z[1] || n < z[0] ? " warn" : ""); }
    function zeigen() {
      var o = wert(id, "seo") || {}, std = seoStd(id), t = o.titel || std.titel, d = o.text || std.text;
      $(".cms-g-titel", box).textContent = t.length > 62 ? t.slice(0, 60) + " …" : t;
      $(".cms-g-text", box).textContent = d.length > 158 ? d.slice(0, 155) + " …" : d;
      zahl("titel", t.length); zahl("text", d.length);
    }
    function seo(k, v) { var o = Object.assign({}, wert(id, "seo")); if (v) o[k] = v; else delete o[k]; if (Object.keys(o).length) setze(id, "seo", o); else { delete ov(id, true).seo; speichern(); } zeigen(); enNeu(id, box); }
    $$("[data-seo]", box).forEach(function (inp) { inp.addEventListener("input", function () { zahl(inp.dataset.seo, (inp.value || inp.placeholder).length); }); inp.addEventListener("change", function () { seo(inp.dataset.seo, inp.value.trim()); }); });
    $$('[name="seo-bild"]', box).forEach(function (r, i) { r.addEventListener("change", function () { seo("bild", i === 0 ? "" : r.value); }); });
    zeigen();
  }
  function geoSuche(id, box) {
    var q = $("[data-geo-q]", box).value.trim(), out = $(".cms-geo-tr", box); if (q.length < 3) return;
    out.innerHTML = "<li>Suche …</li>";
    fetch("https://api3.geo.admin.ch/rest/services/api/SearchServer?type=locations&origins=address&limit=5&sr=4326&searchText=" + encodeURIComponent(q)).then(function (r) { return r.json(); }).then(function (j) {
      var rs = j.results || [];
      out.innerHTML = rs.map(function (r, i) { return '<li><button type="button" data-g="' + i + '">' + esc(r.attrs.label.replace(/<[^>]+>/g, "")) + "</button></li>"; }).join("") || "<li>Nichts gefunden.</li>";
      $$("[data-g]", out).forEach(function (b) { b.addEventListener("click", function () { var a = rs[+b.dataset.g].attrs; geoSetzen(id, box, a.lat, a.lon, true); out.innerHTML = ""; }); });
    }).catch(function () { out.innerHTML = "<li>Suche nicht erreichbar.</li>"; });
  }

  /* ---------- Hochladen + Zuschneiden ---------- */
  function neuerPfad(id, art) { return "assets/img/cms/" + id + "/" + (art === "plan" ? "plan-" : "") + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function ablegen(stem, blob, endung) { UPL[stem + endung] = blob; window.APB_BLOB[stem] = URL.createObjectURL(blob); idbTun("readwrite", function (st) { st.put(blob, stem + endung); }); status(); }
  function hochladen(id, art, files) {
    if (!files.length) return;
    var reihe = files.slice();
    (function weiter() {
      var f = reihe.shift(); if (!f) return;
      if (f.size > 40e6) { meldung(f.name + " ist grösser als 40 MB.", true); return weiter(); }
      var url = URL.createObjectURL(f);
      if (art === "plan") {
        verkleinern(url, 3600, function (blob) {
          var s = neuerPfad(id, "plan"); ablegen(s, blob, "-orig.png");
          var n = clone(wert(id, "plaene")); var c = f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim(); n.push({ src: s, cap: planArt(c)[0] ? c : "" }); setze(id, "plaene", n); planListe(id); weiter();
        }, "image/png");
      } else zuschneiden(url, function (blob, dim) {
        var s = neuerPfad(id, "foto"); ablegen(s, blob, "-orig.jpg");
        var n = clone(wert(id, "bilder")); n.push({ src: s, cap: "", dim: dim }); setze(id, "bilder", n); bilderListe(id); liste(); weiter();
      }, f.name, weiter);
    })();
  }
  function verkleinern(url, max, cb, typ) {
    var im = new Image(); im.onload = function () {
      var f = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
      c.width = Math.round(im.naturalWidth * f); c.height = Math.round(im.naturalHeight * f);
      var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      c.toBlob(function (b) { cb(b); }, typ || "image/jpeg", 0.92);
    }; im.src = url;
  }
  // Zuschneiden: Rahmen mit festem Seitenverhältnis (3:2 quer, 4:5 hoch), verschieben, an den Ecken ziehen, 90° drehen
  function zuschneiden(url, fertig, titel, abbruch, quadrat) {
    var dlg = el('<div class="cms-dlg" role="dialog" aria-modal="true" aria-label="Bild zuschneiden"><div class="cms-dlg-in crop">' +
      '<div class="cms-crop-kopf"><b>Zuschneiden' + (titel ? " · " + esc(titel) : "") + '</b><div class="cms-seg"' + (quadrat ? " hidden" : "") + '><button type="button" data-v="1.5" aria-pressed="true">3:2 quer</button><button type="button" data-v="0.8" aria-pressed="false">4:5 hoch</button></div>' +
      '<button type="button" class="cms-btn ghost" data-dreh>⟳ 90°</button></div><div class="cms-crop-flaeche"><canvas></canvas></div>' +
      '<div class="cms-crop-fuss"><span class="cms-hilfe">Rahmen verschieben, an den Ecken grösser/kleiner ziehen.</span><button type="button" class="cms-btn ghost" data-abbr>Abbrechen</button><button type="button" class="cms-btn" data-ok>Übernehmen</button></div></div></div>');
    document.body.appendChild(dlg);
    var cv = $("canvas", dlg), g = cv.getContext("2d"), im = new Image(), ratio = quadrat ? 1 : 1.5, rot = 0, src = null, sk = 1, r = null, drag = null;
    function quelle() {   // gedrehte Quelle als Canvas
      var c = document.createElement("canvas"), w = im.naturalWidth, h = im.naturalHeight;
      c.width = rot % 180 ? h : w; c.height = rot % 180 ? w : h;
      var x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2); x.rotate(rot * Math.PI / 180); x.drawImage(im, -w / 2, -h / 2); return c;
    }
    function start() {
      src = quelle();
      var fl = $(".cms-crop-flaeche", dlg), mw = fl.clientWidth || 900, mh = fl.clientHeight || 560;
      sk = Math.min(mw / src.width, mh / src.height, 1); cv.width = Math.round(src.width * sk); cv.height = Math.round(src.height * sk);
      var w = cv.width, h = w / ratio; if (h > cv.height) { h = cv.height; w = h * ratio; }
      w *= 0.92; h *= 0.92; r = { x: (cv.width - w) / 2, y: (cv.height - h) / 2, w: w, h: h }; malen();
    }
    function malen() {
      g.clearRect(0, 0, cv.width, cv.height); g.drawImage(src, 0, 0, cv.width, cv.height);
      g.fillStyle = "rgba(0,0,0,.55)"; g.beginPath(); g.rect(0, 0, cv.width, cv.height); g.rect(r.x, r.y + r.h, r.w, -r.h); g.fill("evenodd");
      g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.strokeRect(r.x, r.y, r.w, r.h);
      g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1; for (var i = 1; i < 3; i++) { g.beginPath(); g.moveTo(r.x + r.w * i / 3, r.y); g.lineTo(r.x + r.w * i / 3, r.y + r.h); g.moveTo(r.x, r.y + r.h * i / 3); g.lineTo(r.x + r.w, r.y + r.h * i / 3); g.stroke(); }
      g.fillStyle = "#f15d30"; [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]].forEach(function (q) { g.fillRect(q[0] - 7, q[1] - 7, 14, 14); });
      var aufl = Math.round(r.w / sk) + " × " + Math.round(r.h / sk) + " px";
      $(".cms-crop-fuss .cms-hilfe", dlg).textContent = "Ausschnitt " + aufl + (r.w / sk < 1600 ? " – eher klein, ideal ab 2400 px Breite" : "") + " · Rahmen verschieben, Ecken ziehen.";
    }
    function pos(e) { var b = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - b.left) * cv.width / b.width, (t.clientY - b.top) * cv.height / b.height]; }
    function ab(e) {
      var p = pos(e), ecken = [[r.x, r.y, "nw"], [r.x + r.w, r.y, "ne"], [r.x, r.y + r.h, "sw"], [r.x + r.w, r.y + r.h, "se"]];
      var ec = ecken.filter(function (q) { return Math.abs(q[0] - p[0]) < 16 && Math.abs(q[1] - p[1]) < 16; })[0];
      if (ec) drag = { art: ec[2], r0: Object.assign({}, r) };
      else if (p[0] > r.x && p[0] < r.x + r.w && p[1] > r.y && p[1] < r.y + r.h) drag = { art: "move", dx: p[0] - r.x, dy: p[1] - r.y };
      if (drag) e.preventDefault();
    }
    function zieh(e) {
      if (!drag) return; e.preventDefault(); var p = pos(e);
      if (drag.art === "move") { r.x = Math.max(0, Math.min(cv.width - r.w, p[0] - drag.dx)); r.y = Math.max(0, Math.min(cv.height - r.h, p[1] - drag.dy)); }
      else {
        var o = drag.r0, fx = drag.art.indexOf("w") > -1 ? o.x + o.w : o.x, fy = drag.art.indexOf("n") > -1 ? o.y + o.h : o.y;   // fester Gegenpunkt
        var w = Math.max(40, Math.abs(p[0] - fx)), h = w / ratio;
        var maxW = (drag.art.indexOf("w") > -1 ? fx : cv.width - fx), maxH = (drag.art.indexOf("n") > -1 ? fy : cv.height - fy);
        if (w > maxW) { w = maxW; h = w / ratio; } if (h > maxH) { h = maxH; w = h * ratio; }
        r = { x: drag.art.indexOf("w") > -1 ? fx - w : fx, y: drag.art.indexOf("n") > -1 ? fy - h : fy, w: w, h: h };
      }
      malen();
    }
    function los() { drag = null; }
    cv.addEventListener("mousedown", ab); window.addEventListener("mousemove", zieh); window.addEventListener("mouseup", los);
    cv.addEventListener("touchstart", ab, { passive: false }); cv.addEventListener("touchmove", zieh, { passive: false }); cv.addEventListener("touchend", los);
    function zu() { window.removeEventListener("mousemove", zieh); window.removeEventListener("mouseup", los); dlg.remove(); }
    $$(".cms-seg button", dlg).forEach(function (b) { b.addEventListener("click", function () { ratio = +b.dataset.v; $$(".cms-seg button", dlg).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); start(); }); });
    $("[data-dreh]", dlg).addEventListener("click", function () { rot = (rot + 90) % 360; start(); });
    $("[data-abbr]", dlg).addEventListener("click", function () { zu(); if (abbruch) abbruch(); });
    $("[data-ok]", dlg).addEventListener("click", function () {
      var sw = r.w / sk, sh = r.h / sk, tw = Math.min(2400, Math.round(ratio >= 1 ? sw : sw)), f = Math.min(1, (ratio >= 1 ? 2400 : 1600) / sw);
      var c = document.createElement("canvas"); c.width = Math.round(sw * f); c.height = Math.round(sh * f);
      c.getContext("2d").drawImage(src, r.x / sk, r.y / sk, sw, sh, 0, 0, c.width, c.height);
      c.toBlob(function (b) { zu(); fertig(b, [c.width, c.height]); }, "image/jpeg", 0.9); void tw;
    });
    im.onload = start; im.onerror = function () { zu(); meldung("Das Bild liess sich nicht öffnen. Bitte als JPG oder PNG speichern und nochmals hochladen.", true); if (abbruch) abbruch(); }; im.src = url;
  }

  /* ================= Medien ================= */
  function alleMedien() {
    var out = [];
    alleIds().forEach(function (id) {
      var n = wert(id, "name"), o = wert(id, "ort") || "";
      wert(id, "bilder").forEach(function (x, i) { out.push({ id: id, art: "foto", i: i, src: x.src, cap: x.cap || "", aus: !!x.aus, name: n, ort: o, neu: !!UPL[x.src + "-orig.jpg"] }); });
      wert(id, "plaene").forEach(function (x, i) { out.push({ id: id, art: "plan", i: i, src: x.src, cap: x.cap || "", aus: !!x.aus, name: n, ort: o, neu: !!UPL[x.src + "-orig.png"] }); });
    });
    return out;
  }
  function medienTab() {
    var f = medienFilter;
    body.innerHTML = '<div class="cms-medien"><div class="cms-mfilter"><input type="search" class="cms-in" placeholder="Suchen: Projekt, Ort, Bildunterschrift, Datei …" value="' + esc(f.q) + '">' +
      '<select class="cms-in" data-f="art"><option value="">Fotos und Pläne</option><option value="foto">Nur Fotos</option><option value="plan">Nur Pläne</option></select>' +
      '<select class="cms-in" data-f="projekt"><option value="">Alle Projekte</option>' + alleIds().map(function (id) { return '<option value="' + esc(id) + '">' + esc(id + " · " + wert(id, "name")) + "</option>"; }).join("") + "</select>" +
      '<label class="cms-chk"><input type="checkbox" data-f="aus"> nur ausgeblendete</label><span class="cms-mzahl"></span></div><ul class="cms-mraster"></ul></div>';
    $("[data-f=art]", body).value = f.art; $("[data-f=projekt]", body).value = f.projekt; $("[data-f=aus]", body).checked = f.aus;
    $("input[type=search]", body).addEventListener("input", function (e) { f.q = e.target.value; raster(); });
    $$("[data-f]", body).forEach(function (s) { s.addEventListener("change", function () { f[s.dataset.f] = s.type === "checkbox" ? s.checked : s.value; raster(); }); });
    raster();
    function raster() {
      var q = f.q.toLowerCase().split(/\s+/).filter(Boolean);
      var m = alleMedien().filter(function (x) {
        if (f.art && x.art !== f.art) return false; if (f.projekt && x.id !== f.projekt) return false; if (f.aus && !x.aus) return false;
        var hay = (x.id + " " + x.name + " " + x.ort + " " + x.cap + " " + x.src + " " + (x.art === "plan" ? "plan" : "foto")).toLowerCase();
        return q.every(function (w) { return hay.indexOf(w) > -1; });
      });
      $(".cms-mzahl", body).textContent = m.length + " Dateien";
      $(".cms-mraster", body).innerHTML = m.slice(0, 400).map(function (x, k) {
        return '<li><button type="button" data-m="' + k + '" class="' + (x.aus ? "aus " : "") + x.art + '"><img src="' + esc(bildUrl(x.src, true, x.art === "plan")) + '" alt="" loading="lazy"><span><b>' + esc(x.name) + "</b><small>" + (x.art === "plan" ? "Plan" : "Foto") + " " + (x.i + 1) + (x.cap ? " · " + esc(x.cap) : "") + "</small></span>" + (x.neu ? '<i class="tag neu">neu</i>' : "") + "</button></li>";
      }).join("") || '<li class="cms-leer">Keine Treffer.</li>';
      $$("[data-m]", body).forEach(function (b) { b.addEventListener("click", function () { detail(m[+b.dataset.m]); }); });
    }
    function detail(x) {
      var plan = x.art === "plan", gross = bildUrl(x.src, false, plan);
      var dlg = el('<div class="cms-dlg" role="dialog" aria-modal="true" aria-label="Datei"><div class="cms-dlg-in medium"><div class="cms-md-bild' + (plan ? " plan" : "") + '"><img src="' + esc(gross) + '" alt=""></div><div class="cms-md-info">' +
        '<span class="eyebrow">' + (plan ? "Plan" : "Foto") + " " + (x.i + 1) + '</span><h3>' + esc(x.name) + " <span>" + esc(x.ort) + "</span></h3>" +
        feld(plan ? "Planbezeichnung" : "Bildunterschrift", '<input class="cms-in" data-cap value="' + esc(x.cap) + '">', 2) +
        '<dl><dt>Datei</dt><dd>' + esc(x.src) + (x.neu ? " (neu, noch nicht veröffentlicht)" : "") + '</dd><dt>Grösse</dt><dd class="cms-px">…</dd></dl>' +
        '<div class="cms-reihe">' + (plan ? "" : '<button type="button" class="cms-btn" data-crop>Zuschneiden</button>') + '<button type="button" class="cms-btn ghost" data-aus>' + (x.aus ? "Einblenden" : "Ausblenden") + '</button><button type="button" class="cms-btn ghost" data-zum>Zum Projekt</button><a class="cms-btn ghost" href="' + esc(gross) + '" target="_blank" rel="noopener">Original ↗</a></div>' +
        '<button type="button" class="cms-dlg-x" aria-label="Schliessen">×</button></div></div></div>');
      document.body.appendChild(dlg);
      var zu = function () { dlg.remove(); raster(); };
      $(".cms-dlg-x", dlg).addEventListener("click", zu); dlg.addEventListener("click", function (e) { if (e.target === dlg) zu(); });
      var bi = $(".cms-md-bild img", dlg); bi.onload = function () { $(".cms-px", dlg).textContent = bi.naturalWidth + " × " + bi.naturalHeight + " px (Webversion)"; };
      var k = plan ? "plaene" : "bilder";
      $("[data-cap]", dlg).addEventListener("change", function (e) { var a = clone(wert(x.id, k)); a[x.i].cap = e.target.value; setze(x.id, k, a); x.cap = e.target.value; });
      $("[data-aus]", dlg).addEventListener("click", function () { var a = clone(wert(x.id, k)); if (a[x.i].aus) delete a[x.i].aus; else a[x.i].aus = true; setze(x.id, k, a); zu(); });
      $("[data-zum]", dlg).addEventListener("click", function () { dlg.remove(); aktuell = x.id; tab = "projekte"; zeichnen(); });
      var cr = $("[data-crop]", dlg); if (cr) cr.addEventListener("click", function () {
        dlg.remove();
        zuschneiden(gross, function (blob, dim) { var s = neuerPfad(x.id, "foto"); ablegen(s, blob, "-orig.jpg"); var a = clone(wert(x.id, "bilder")); a[x.i] = { src: s, cap: a[x.i].cap, dim: dim }; setze(x.id, "bilder", a); raster(); meldung("Neuer Ausschnitt übernommen."); });
      });
    }
  }

  /* ================= Startseite ================= */
  var HERO_STD = (function () { var h = document.querySelector("[data-hero-std]"); return h ? h.getAttribute("data-hero-std").split(",") : ["333-kff", "319-sag", "308-mzu", "310-gws", "313-gbw", "327-sdu"]; })();
  var LEISTE_STD = D.rail || ["319-sag", "333-kff", "310-gws", "292-mlw", "313-gbw", "318-epu", "263-piu"];
  function kz() { return clone((DRAFT.startseite || {}).kennzahlen || STD.kennzahlen || []); }
  function kzHTML() {
    return '<p class="cms-hilfe">Vier Zahlen mit kurzem Text; die Zahl zählt beim Erscheinen hoch. Nur geprüfte Angaben.</p><div class="cms-kz">' + kz().map(function (k, i) {
      return '<div class="cms-kz-z" data-i="' + i + '">' + feld("Zahl", '<input class="cms-in" type="number" min="0" max="999999" data-kz="0" value="' + esc(k[0]) + '">') + feld("Zusatz", '<input class="cms-in" data-kz="1" maxlength="12" value="' + esc(k[1]) + '" placeholder="z. B. + oder Mio. Fr.">') +
        feld("Text", '<textarea class="cms-in" rows="3" data-kz="2" maxlength="140">' + esc(k[2]) + "</textarea>", 2) + "</div>";
    }).join("") + '</div><div class="cms-en-box">' + enListe(kz().reduce(function (a, k) { return a.concat([k[1], k[2]]); }, [])) + "</div>";
  }
  function kzBinden() {
    enFelder(body);
    $$("[data-kz]", body).forEach(function (inp) { inp.addEventListener("change", function () {
      var a = kz(), i = +inp.closest(".cms-kz-z").dataset.i, j = +inp.dataset.kz, v = inp.value.trim();
      if (j === 0) { if (!/^\d{1,6}$/.test(v)) { inp.classList.add("fehlt"); meldung("Bitte eine ganze Zahl ohne Leerzeichen eingeben, z. B. 120.", true); return; } v = +v; }
      if (j === 2 && !v) { inp.classList.add("fehlt"); meldung("Der Text zur Zahl darf nicht leer sein.", true); return; }
      inp.classList.remove("fehlt"); a[i][j] = v;
      var st = DRAFT.startseite = Object.assign({}, DRAFT.startseite);
      if (JSON.stringify(a) === JSON.stringify(STD.kennzahlen)) delete st.kennzahlen; else st.kennzahlen = a; speichern();
    }); });
  }
  function startTab() {
    var st = DRAFT.startseite, bl = DRAFT.seiten["index.html"] || {};
    var hero = st.hero || HERO_STD, leiste = st.leiste || LEISTE_STD;
    var reih = (bl.reihenfolge || []).slice(); BLOECKE.forEach(function (b) { if (reih.indexOf(b[0]) < 0) reih.push(b[0]); });
    reih = ["hero"].concat(reih.filter(function (k) { return k !== "hero" && k !== "kontakt"; })).concat(["kontakt"]);
    var aus = bl.aus || [];
    body.innerHTML = '<div class="cms-start"><div class="cms-ed-kopf"><div><span class="eyebrow">Startseite</span><h2>Was zeigt die Startseite?</h2></div><div class="cms-ed-aktion"><button type="button" class="cms-btn ghost" data-vorschau="index.html?cms=1">Vorschau</button></div></div>' +
      sek("Startbilder (Karussell oben)", '<p class="cms-hilfe">3–8 Projekte. Gezeigt wird jeweils das Titelbild. Ziehen zum Sortieren.</p><ul class="cms-pliste raster" data-l="hero"></ul>' + waehler("hero")) +
      sek("Projektauswahl (Leiste «Ausgewählte Arbeiten»)", '<p class="cms-hilfe">4–10 Projekte, ziehen zum Sortieren.</p><ul class="cms-pliste raster" data-l="leiste"></ul>' + waehler("leiste")) +
      sek("Blöcke der Startseite", '<p class="cms-hilfe">Reihenfolge der Abschnitte ziehen oder mit den Pfeilen ändern, einzelne ausblenden. Startbilder und Abschluss bleiben fest – so kann die Seite nicht «kaputt» gehen.</p><ul class="cms-bloecke"></ul>') +
      sek("Kennzahlen (Abschnitt «Über uns»)", kzHTML()) +
      sek("Projekte in «Auswahl»", '<p class="cms-hilfe">Filter «Auswahl» auf der Projektseite. Antippen zum Ein-/Ausschalten.</p><div class="cms-chips">' + alleIds().map(function (id) { return '<button type="button" class="cms-chip" data-sel="' + esc(id) + '" aria-pressed="' + !!wert(id, "sel") + '">' + esc(wert(id, "name")) + "</button>"; }).join("") + "</div>") + "</div>";
    projListe("hero", hero); projListe("leiste", leiste); kzBinden();
    var ul = $(".cms-bloecke", body);
    ul.innerHTML = reih.map(function (k, i) {
      var b = BLOECKE.filter(function (x) { return x[0] === k; })[0]; if (!b) return "";
      return '<li data-i="' + i + '"' + (b[2] ? ' data-fest="1" class="fest"' : aus.indexOf(k) > -1 ? ' class="aus"' : "") + '><span class="cms-griff">' + (b[2] ? "🔒" : "⋮⋮") + "</span><b>" + esc(b[1]) + "</b>" +
        (b[2] ? '<small>fest</small>' : '<div class="cms-mini"><button type="button" data-schieb="-1">↑</button><button type="button" data-schieb="1">↓</button><button type="button" data-baus="' + k + '">' + (aus.indexOf(k) > -1 ? "Einblenden" : "Ausblenden") + "</button></div>") + "</li>";
    }).join("");
    sortierbar(ul, function (ord) {
      var neu = ord.map(function (i) { return reih[i]; }).filter(function (k) { return k !== "hero" && k !== "kontakt"; });
      var s = DRAFT.seiten["index.html"] = Object.assign({}, DRAFT.seiten["index.html"] || {}); s.reihenfolge = neu; speichern(); startTab();
    });
    $$("[data-baus]", ul).forEach(function (b) { b.addEventListener("click", function () { var s = DRAFT.seiten["index.html"] = Object.assign({}, DRAFT.seiten["index.html"] || {}), a = (s.aus || []).slice(), i = a.indexOf(b.dataset.baus); if (i > -1) a.splice(i, 1); else a.push(b.dataset.baus); s.aus = a; speichern(); startTab(); }); });
    $$("[data-sel]", body).forEach(function (b) { b.addEventListener("click", function () { var v = !wert(b.dataset.sel, "sel"); setze(b.dataset.sel, "sel", v); b.setAttribute("aria-pressed", v); }); });
  }
  function waehler(l) { return '<div class="cms-reihe"><select class="cms-in" data-add="' + l + '"><option value="">+ Projekt hinzufügen …</option>' + alleIds().map(function (id) { return '<option value="' + esc(id) + '">' + esc(id + " · " + wert(id, "name") + ", " + (wert(id, "ort") || "")) + "</option>"; }).join("") + "</select></div>"; }
  function projListe(l, ids) {
    var ul = $('[data-l="' + l + '"]', body), max = l === "hero" ? 8 : 10;
    ul.innerHTML = ids.map(function (id, i) { var b = wert(id, "bilder").filter(function (x) { return !x.aus; })[0]; return '<li data-i="' + i + '"><div class="cms-thumb">' + (b ? '<img src="' + esc(bildUrl(b.src, true)) + '" alt="" loading="lazy">' : "") + '<i class="tag">' + (i + 1) + "</i></div><b>" + esc(wert(id, "name") || id) + "</b><small>" + esc(wert(id, "ort") || "") + '</small><div class="cms-mini"><button type="button" data-schieb="-1">←</button><button type="button" data-schieb="1">→</button><button type="button" data-weg="' + i + '">Entfernen</button></div></li>'; }).join("");
    function set(neu) { DRAFT.startseite = Object.assign({}, DRAFT.startseite); DRAFT.startseite[l] = neu; speichern(); startTab(); }
    sortierbar(ul, function (ord) { set(ord.map(function (i) { return ids[i]; })); });
    $$("[data-weg]", ul).forEach(function (b) { b.addEventListener("click", function () { var n = ids.slice(); n.splice(+b.dataset.weg, 1); if (n.length < (l === "hero" ? 1 : 2)) { meldung("Mindestens " + (l === "hero" ? 1 : 2) + " Projekte.", true); return; } set(n); }); });
    $('[data-add="' + l + '"]', body).addEventListener("change", function (e) { var v = e.target.value; if (!v) return; if (ids.indexOf(v) > -1) { meldung("Dieses Projekt ist schon in der Liste."); return; } if (ids.length >= max) { meldung("Höchstens " + max + " Projekte.", true); return; } set(ids.concat([v])); });
  }

  /* ================= Aktuell (Meldungen) ================= */
  var STD = (function () { try { return JSON.parse($("#cms-std").textContent); } catch (e) { return {}; } })();
  var ARTEN = STD.arten || ["Projekt", "Fertigstellung", "Büro", "Karriere"];
  var MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  function monat(d) { var m = /^(\d{4})-(\d{2})$/.exec(d || ""); return m ? MON[+m[2] - 1] + " " + m[1] : "ohne Datum"; }
  function neueId(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function aktStd() { return (STD.aktuell || []).map(function (n, i) { return Object.assign({ id: "std" + i }, n); }); }
  function akt(quelle) { var q = quelle || DRAFT; return q.aktuell ? q.aktuell : aktStd(); }
  function aktSort(a) { return a.slice().sort(function (x, y) { return (y.datum || "") < (x.datum || "") ? -1 : (y.datum || "") > (x.datum || "") ? 1 : 0; }); }
  function aktSetzen(a) { DRAFT.aktuell = aktSort(a); speichern(); }
  function aktBild(n, gross) {
    if (n.bild) return /\.\w{3,4}$/.test(n.bild) ? n.bild : bildUrl(n.bild, !gross);
    if (n.projekt && (byId[n.projekt] || istNeu(n.projekt))) { var b = wert(n.projekt, "bilder").filter(function (x) { return !x.aus; })[0]; if (b) return bildUrl(b.src, !gross); }
    return "";
  }
  function aktStatus(n) {
    var alt = akt(PUB).filter(function (x) { return x.id === n.id; })[0];
    return !alt ? "neu" : JSON.stringify(alt) !== JSON.stringify(n) ? "geändert" : "";
  }
  var aktSel = null;
  function aktuellTab() {
    var a = akt(), sichtbar = a.filter(function (n) { return !n.aus; });
    body.innerHTML = '<div class="cms-split"><aside class="cms-liste mehr"><div class="cms-liste-kopf"><button type="button" class="cms-btn" data-neu>+ Neue Meldung</button>' +
      '<p class="cms-hilfe">Neueste zuerst. Die ersten drei sichtbaren erscheinen auf der Startseite.</p></div><ul>' +
      a.map(function (n) {
        var im = aktBild(n), st = aktStatus(n), start = sichtbar.indexOf(n) > -1 && sichtbar.indexOf(n) < 3;
        return '<li><button type="button" data-a="' + esc(n.id) + '" aria-current="' + (n.id === aktSel) + '">' + (im ? '<img src="' + esc(im) + '" alt="" loading="lazy">' : '<span class="cms-noimg"></span>') +
          "<span><b>" + esc(n.titel || "Ohne Titel") + "</b><small>" + esc((n.art || "") + " · " + monat(n.datum)) + '</small><span class="cms-tags">' +
          (start ? '<i class="tag">Startseite</i>' : "") + (st ? '<i class="tag' + (st === "neu" ? " neu" : "") + '">' + st + "</i>" : "") + (n.aus ? '<i class="tag aus">aus</i>' : "") + "</span></span></button></li>";
      }).join("") + '</ul></aside><section class="cms-edit"></section></div>';
    $("[data-neu]", body).addEventListener("click", function () {
      var d = new Date(), n = { id: neueId("m"), datum: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"), art: "Projekt", titel: "", text: "" };
      aktSetzen([n].concat(akt())); aktSel = n.id; aktuellTab(); var t = $('[data-n="titel"]', body); if (t) t.focus();
    });
    $$("[data-a]", body).forEach(function (b) { b.addEventListener("click", function () { aktSel = b.dataset.a; aktuellTab(); }); });
    var n = a.filter(function (x) { return x.id === aktSel; })[0];
    if (n) aktEditor(n); else $(".cms-edit", body).innerHTML = '<p class="cms-leer">Meldung links auswählen oder eine neue schreiben.</p>';
  }
  function aktEditor(n) {
    var box = $(".cms-edit", body), bildArt = n.bild ? "eigen" : n.keinbild ? "kein" : "projekt";
    function aendern(k, v) { var a = clone(akt()), x = a.filter(function (y) { return y.id === n.id; })[0]; if (v === "" || v == null || v === false) delete x[k]; else x[k] = v; aktSetzen(a); n = x; }
    box.innerHTML = '<div class="cms-ed-kopf"><div><span class="eyebrow">Meldung · ' + esc(monat(n.datum)) + "</span><h2>" + esc(n.titel || "Neue Meldung") + "</h2></div>" +
      '<div class="cms-ed-aktion"><a class="cms-btn ghost" href="aktuell.html" target="_blank" rel="noopener">Seite «Aktuell» ↗</a><button type="button" class="cms-btn ghost" data-loeschen>Löschen</button></div></div>' +
      '<div class="cms-akt"><div>' +
      sek("Inhalt", '<div class="cms-grid">' +
        feld("Datum (Monat)", '<input class="cms-in" type="month" data-n="datum" value="' + esc(n.datum || "") + '">') +
        feld("Art", '<select class="cms-in" data-n="art">' + ARTEN.map(function (x) { return "<option" + (x === n.art ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select>") +
        feld("Titel", '<input class="cms-in" data-pflicht="Der Titel" data-n="titel" value="' + esc(n.titel || "") + '" placeholder="z. B. Schulhaus Pünt, Uster: Hort umgebaut">', 2) +
        feld('Text <small class="cms-zahl"></small>', '<textarea class="cms-in" rows="4" data-n="text" placeholder="2–3 Sätze: was, wo, wann.">' + esc(n.text || "") + "</textarea>", 2) +
        feld("Sichtbarkeit", '<label class="cms-chk"><input type="checkbox" data-n="aus"' + (n.aus ? " checked" : "") + "> Auf der Website ausblenden</label>", 2) + "</div>") +
      sek("Verknüpfung", '<div class="cms-grid">' +
        feld("Projekt", '<select class="cms-in" data-n="projekt"><option value="">– kein Projekt –</option>' + alleIds().map(function (id) { return '<option value="' + esc(id) + '"' + (id === n.projekt ? " selected" : "") + ">" + esc(id + " · " + wert(id, "name") + ", " + (wert(id, "ort") || "")) + "</option>"; }).join("") + "</select>", 2) +
        feld("Eigener Link (optional)", '<input class="cms-in" data-n="link" value="' + esc(n.link || "") + '" placeholder="leer = zum Projekt · z. B. karriere.html oder https://…">') +
        feld("Linktext", '<input class="cms-in" data-n="linktext" value="' + esc(n.linktext || "") + '" placeholder="' + (n.projekt ? "Zum Projekt" : "z. B. Zur Chronik") + '">') + "</div>") +
      sek("Bild", '<div class="cms-seg" data-bildart>' + [["projekt", "Titelbild des Projekts"], ["eigen", "Eigenes Bild"], ["kein", "Kein Bild"]].map(function (x) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (x[0] === bildArt) + '">' + x[1] + "</button>"; }).join("") + "</div>" +
        (bildArt === "eigen" ? '<label class="cms-drop klein"><input type="file" accept="image/jpeg,image/png,image/webp" hidden data-aktbild><b>' + (n.bild ? "Anderes Bild wählen" : "Bild hochladen") + "</b><span>wird 3:2 zugeschnitten</span></label>" : "") +
        (bildArt === "projekt" && !n.projekt ? '<p class="cms-hilfe">Zuerst oben ein Projekt wählen – oder ein eigenes Bild hochladen.</p>' : "")) +
      sek("Englisch", aktEn(n)) +
      '</div><aside class="cms-vorschau"><span class="eyebrow">Vorschau</span><div class="cms-vk"></div></aside></div>';
    function vorschau() {
      var im = n.keinbild ? "" : aktBild(n, true), lt = n.linktext || (n.projekt ? "Zum Projekt" : "");
      $(".cms-vk", box).innerHTML = '<article class="news"><div class="news-a">' + (im ? '<div class="media"><img src="' + esc(im) + '" alt=""></div>' : '<div class="media news-blank"><span>apb</span></div>') +
        '<div class="news-t"><span class="news-meta"><b>' + esc(n.art || "") + "</b> · " + esc(monat(n.datum)) + "</span><h3>" + esc(n.titel || "Titel") + "</h3><p>" + esc(n.text || "") + "</p>" + (lt ? '<span class="link">' + esc(lt) + '<span class="arr"></span></span>' : "") + "</div></div></article>";
      var z = (n.text || "").length; $(".cms-zahl", box).textContent = z ? "· " + z + " Zeichen" + (z > 300 ? " – eher lang, ideal bis 300" : "") : "";
    }
    vorschau();
    $$("[data-n]", box).forEach(function (inp) {
      inp.addEventListener("change", function () {
        var k = inp.dataset.n, v = inp.type === "checkbox" ? inp.checked : inp.value.trim();
        if (k === "link" && v && !/^(https:\/\/|[a-z0-9-]+\.html)/.test(v)) meldung("Link: entweder eine Seite dieser Website (z. B. karriere.html) oder eine https-Adresse.", true);
        aendern(k, v); vorschau();
        if (k === "titel") $("h2", box).textContent = v || "Neue Meldung";
        if (k === "datum" || k === "aus" || k === "titel" || k === "projekt" || k === "art") { var y = window.scrollY; aktuellTab(); window.scrollTo(0, y); }
      });
    });
    $$("[data-bildart] button", box).forEach(function (b) { b.addEventListener("click", function () {
      var v = b.dataset.v;
      if (v === "eigen") { var i = document.createElement("input"); i.type = "file"; i.accept = "image/jpeg,image/png,image/webp"; i.addEventListener("change", function () { bildWahl(i.files[0]); }); i.click(); return; }
      aendern("bild", ""); aendern("keinbild", v === "kein"); var y = window.scrollY; aktuellTab(); window.scrollTo(0, y);
    }); });
    function bildWahl(f) {
      if (!f) return;
      zuschneiden(URL.createObjectURL(f), function (blob) { var s = "assets/img/cms/aktuell/" + neueId(""); ablegen(s, blob, "-orig.jpg"); aendern("keinbild", false); aendern("bild", s); var y = window.scrollY; aktuellTab(); window.scrollTo(0, y); }, f.name);
    }
    var up = $("[data-aktbild]", box); if (up) up.addEventListener("change", function () { bildWahl(up.files[0]); up.value = ""; });
    $("[data-loeschen]", box).addEventListener("click", function () {
      if (!confirm("Meldung «" + (n.titel || "ohne Titel") + "» löschen? (Ausblenden geht auch.)")) return;
      aktSetzen(akt().filter(function (x) { return x.id !== n.id; })); aktSel = null; aktuellTab();
    });
    enFelder(box);
  }

  /* ---------- Englisch für Meldungen und Stellen ---------- */
  var STD_TEXTE = (function () { var t = {}; (STD.aktuell || []).forEach(function (n) { t[n.titel] = t[n.text] = t[n.linktext] = 1; }); (STD.stellen || []).forEach(function (j) { [j.label, j.titel, j.pensum].concat(j.abschnitte).forEach(function (x) { t[x] = 1; }); }); (STD.team || []).forEach(function (m) { t[m.ausbildung] = t[m.funktion] = 1; }); (STD.kennzahlen || []).forEach(function (k) { t[k[1]] = t[k[2]] = 1; }); return t; })();
  function enListe(texte) {
    var et = DRAFT.en_texte || {}, eh = DRAFT.en_hand || {}, z = [];
    texte.filter(function (t) { return t && /[A-Za-zÄÖÜäöü]{3,}/.test(t); }).forEach(function (t) {
      t = t.replace(/\s+/g, " ").trim(); if (ARTEN.indexOf(t) > -1) return;
      if (et[t] == null && STD_TEXTE[t]) return;
      var attr = ' class="cms-in" data-ent="' + esc(t) + '" aria-label="Englisch für: ' + esc(t.slice(0, 60)) + '" placeholder="leer lassen = automatisch übersetzen"',
        st = et[t] == null ? '<span class="cms-en-st offen">wird beim Veröffentlichen übersetzt</span>' : eh[t] ? '<span class="cms-en-st hand">von Hand</span>' : '<span class="cms-en-st auto">Vorschlag (automatisch)</span>';
      z.push('<div class="cms-en-z"><small>' + esc(t) + "</small>" + (t.length > 90 ? "<textarea" + attr + ' rows="3">' + esc(et[t] || "") + "</textarea>" : "<input" + attr + ' value="' + esc(et[t] || "") + '">') + '<div class="cms-en-info">' + st + "</div></div>");
    });
    return '<p class="cms-hilfe">Englisch entsteht beim Veröffentlichen automatisch und ist als «Vorschlag» markiert. Überschreiben Sie einen Vorschlag, gilt «von Hand» – die automatische Übersetzung ersetzt ihn nie. Feld leeren = wieder automatisch übersetzen. Unveränderte Texte haben schon ihre geprüfte Übersetzung.</p>' +
      (z.length ? '<div class="cms-en">' + z.join("") + "</div>" : '<p class="cms-hilfe">Keine neuen Texte.</p>');
  }
  function aktEn(n) { return enListe([n.titel, n.text, n.linktext]); }
  function enFelder(box) {
    $$("[data-ent]", box).forEach(function (inp) { inp.addEventListener("change", function () {
      var t = inp.dataset.ent, v = inp.value.trim(), et = DRAFT.en_texte = Object.assign({}, DRAFT.en_texte), eh = DRAFT.en_hand = Object.assign({}, DRAFT.en_hand);
      if (v) { et[t] = v; eh[t] = true; } else { delete et[t]; delete eh[t]; }
      if (!Object.keys(eh).length) delete DRAFT.en_hand;
      speichern(); var info = inp.parentNode.querySelector(".cms-en-info"); if (info) info.innerHTML = v ? '<span class="cms-en-st hand">von Hand</span>' : '<span class="cms-en-st offen">wird beim Veröffentlichen übersetzt</span>';
    }); });
  }

  /* ================= Büro: Team und Kontakt ================= */
  function bue(quelle) { var b = (quelle || DRAFT).buero || {}; return { team: b.team || clone(STD.team || []), kontakt: Object.assign({}, STD.kontakt, b.kontakt) }; }
  function bueSetzen(b) {
    var o = {}; if (JSON.stringify(b.team) !== JSON.stringify(STD.team)) o.team = b.team;
    var k = {}; Object.keys(b.kontakt).forEach(function (x) { if (b.kontakt[x] !== (STD.kontakt || {})[x]) k[x] = b.kontakt[x]; }); if (Object.keys(k).length) o.kontakt = k;
    if (Object.keys(o).length) DRAFT.buero = o; else delete DRAFT.buero; speichern();
  }
  function telOk(v) { var d = String(v || "").replace(/\D/g, "").replace(/^0041/, "").replace(/^41(?=\d{9}$)/, "").replace(/^0/, ""); return /^[1-9]\d{8}$/.test(d); }
  function mailOk(v) { return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(String(v || "").trim()); }
  function bueroTab() {
    var b = bue();
    body.innerHTML = '<div class="cms-buero"><div class="cms-ed-kopf"><div><span class="eyebrow">Büro</span><h2>Team und Kontakt</h2></div><div class="cms-ed-aktion"><button type="button" class="cms-btn ghost" data-vorschau="buero.html#team">Seite «Büro» ansehen</button></div></div>' +
      sek("Team", '<p class="cms-hilfe">Reihenfolge wie auf der Seite «Büro» – ziehen oder mit den Pfeilen. Porträts werden quadratisch zugeschnitten. Wer das Büro verlässt: ausblenden oder entfernen.</p><ul class="cms-team">' +
        b.team.map(function (m, i) {
          return '<li data-i="' + i + '" class="' + (m.aus ? "aus" : "") + '"><span class="cms-griff" title="Ziehen zum Sortieren">⋮⋮</span><div class="cms-portrait"><img src="' + esc(bildUrl(m.bild, false)) + '" alt="" onerror="this.src=\'assets/img/team/platzhalter.jpg\'"><button type="button" class="cms-btn ghost" data-bild="' + i + '">Porträt ändern</button></div>' +
            '<div class="cms-grid">' + feld("Name", '<input class="cms-in" data-pflicht="Der Name" data-t="name" value="' + esc(m.name || "") + '">') + feld("Ausbildung", '<input class="cms-in" data-t="ausbildung" value="' + esc(m.ausbildung || "") + '" placeholder="z. B. Dipl. Architektin FH">') +
            feld("Funktion", '<input class="cms-in" data-t="funktion" value="' + esc(m.funktion || "") + '" placeholder="z. B. Planung, Bauleitung">', 2) + "</div>" +
            '<div class="cms-mini"><button type="button" data-schieb="-1" aria-label="nach oben">↑</button><button type="button" data-schieb="1" aria-label="nach unten">↓</button><button type="button" data-aus>' + (m.aus ? "Einblenden" : "Ausblenden") + '</button><button type="button" data-weg>Entfernen</button></div></li>';
        }).join("") + '</ul><button type="button" class="cms-btn ghost" data-plus-team>+ Person</button>') +
      sek("Kontakt", '<p class="cms-hilfe">Gilt überall auf der Website (Kopf, Fuss, Seite «Kontakt», Suchmaschinen). Die Adresse ändert sich nur bei einem Umzug – dafür bitte Dominik melden.</p><div class="cms-grid">' +
        feld("Telefon", '<input class="cms-in" type="tel" data-k="telefon" value="' + esc(b.kontakt.telefon || "") + '" placeholder="+41 44 944 60 80">') +
        feld("Fax", '<input class="cms-in" type="tel" data-k="fax" value="' + esc(b.kontakt.fax || "") + '">') +
        feld("E-Mail", '<input class="cms-in" type="email" data-k="email" value="' + esc(b.kontakt.email || "") + '">', 2) + '</div><p class="cms-feldfehler" role="alert" hidden></p>') +
      sek("Englisch", '<div class="cms-en-box">' + enListe(b.team.reduce(function (a, m) { return a.concat([m.ausbildung, m.funktion]); }, [])) + "</div>") + "</div>";
    enFelder(body);
    var ul = $(".cms-team", body);
    function aendern(i, f) { var x = bue(); f(x.team, i); bueSetzen(x); }
    $$("li", ul).forEach(function (li) {
      var i = +li.dataset.i;
      $$("[data-t]", li).forEach(function (inp) { inp.addEventListener("change", function () { aendern(i, function (t) { t[i][inp.dataset.t] = inp.value.trim(); }); }); });
      $("[data-aus]", li).addEventListener("click", function () { aendern(i, function (t) { if (t[i].aus) delete t[i].aus; else t[i].aus = true; }); bueroTab(); });
      $("[data-weg]", li).addEventListener("click", function () { var m = bue().team[i]; if (!confirm("«" + (m.name || "Ohne Namen") + "» aus dem Team entfernen? (Ausblenden geht auch.)")) return; aendern(i, function (t) { t.splice(i, 1); }); bueroTab(); });
      $("[data-bild]", li).addEventListener("click", function () {
        var f = document.createElement("input"); f.type = "file"; f.accept = "image/jpeg,image/png,image/webp";
        f.onchange = function () { if (!f.files[0]) return; zuschneiden(URL.createObjectURL(f.files[0]), function (blob) { var stem = "assets/img/cms/team/" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); ablegen(stem, blob, "-orig.jpg"); aendern(i, function (t) { t[i].bild = stem; }); bueroTab(); }, bue().team[i].name, null, true); };
        f.click();
      });
    });
    sortierbar(ul, function (ord) { var x = bue(); x.team = umordnen(x.team, ord); bueSetzen(x); bueroTab(); });
    $("[data-plus-team]", body).addEventListener("click", function () { var x = bue(); x.team.push({ id: neueId("person-"), name: "", ausbildung: "", funktion: "", bild: "assets/img/team/platzhalter" }); bueSetzen(x); bueroTab(); var l = $$(".cms-team li", body); $('[data-t="name"]', l[l.length - 1]).focus(); });
    $$("[data-k]", body).forEach(function (inp) { inp.addEventListener("change", function () {
      var v = inp.value.trim(), k = inp.dataset.k, ok = k === "email" ? mailOk(v) : telOk(v), fe = $(".cms-feldfehler", body);
      inp.classList.toggle("fehlt", !ok); inp.setAttribute("aria-invalid", !ok);
      if (!ok) { fe.hidden = false; fe.textContent = k === "email" ? "Diese E-Mail-Adresse sieht nicht vollständig aus (Beispiel: info@apb-architekten.ch). Sie wird erst übernommen, wenn sie stimmt." : "Bitte eine Schweizer Nummer mit Vorwahl eingeben, z. B. 044 944 60 80 oder +41 44 944 60 80. Sie wird erst übernommen, wenn sie stimmt."; return; }
      fe.hidden = true; var x = bue(); x.kontakt[k] = v; bueSetzen(x);
    }); });
  }

  /* ================= Stellen ================= */
  function stl(quelle) { var q = (quelle || DRAFT).stellen || {}; return { liste: q.liste || clone(STD.stellen || []), lehre: Object.assign({}, STD.lehre, q.lehre) }; }
  function stlSetzen(s) { DRAFT.stellen = s; speichern(); }
  var stlSel = null;
  function stellenTab() {
    var s = stl(), pub = stl(PUB);
    body.innerHTML = '<div class="cms-split"><aside class="cms-liste mehr"><div class="cms-liste-kopf"><button type="button" class="cms-btn" data-neu>+ Neue Stelle</button>' +
      '<p class="cms-hilfe">Reihenfolge wie auf der Seite «Karriere» – ziehen oder mit den Pfeilen.</p></div><ul class="cms-stl">' +
      s.liste.map(function (j, i) {
        var alt = pub.liste.filter(function (x) { return x.id === j.id; })[0], st = !alt ? "neu" : JSON.stringify(alt) !== JSON.stringify(j) ? "geändert" : "";
        return '<li data-i="' + i + '"><button type="button" data-j="' + esc(j.id) + '" aria-current="' + (j.id === stlSel) + '"><span><b>' + esc(j.label || "Ohne Bezeichnung") + "</b><small>" + esc(j.pensum || "") + '</small><span class="cms-tags">' +
          '<i class="tag' + (j.offen ? " offen" : "") + '">' + (j.offen ? "offen" : "initiativ") + "</i>" + (st ? '<i class="tag' + (st === "neu" ? " neu" : "") + '">' + st + "</i>" : "") + (j.aus ? '<i class="tag aus">aus</i>' : "") + "</span></span></button>" +
          '<div class="cms-mini"><button type="button" data-schieb="-1" aria-label="nach oben">↑</button><button type="button" data-schieb="1" aria-label="nach unten">↓</button></div></li>';
      }).join("") + '</ul><ul><li><button type="button" data-j="__lehre" aria-current="' + (stlSel === "__lehre") + '"><span><b>Lehrstelle</b><small>Beginn ' + esc(monat(s.lehre.beginn)) + '</small><span class="cms-tags">' +
      (JSON.stringify(s.lehre) !== JSON.stringify(pub.lehre) ? '<i class="tag">geändert</i>' : "") + "</span></span></button></li></ul></aside><section class=\"cms-edit\"></section></div>";
    $("[data-neu]", body).addEventListener("click", function () {
      var s2 = stl(), j = { id: neueId("stelle-"), label: "", titel: "", pensum: "80–100%", ref: "", kontakt: "Pia Kiebel", offen: true, abschnitte: [""] };
      s2.liste.unshift(j); stlSetzen(s2); stlSel = j.id; stellenTab(); var t = $('[data-s="label"]', body); if (t) t.focus();
    });
    $$("[data-j]", body).forEach(function (b) { b.addEventListener("click", function () { stlSel = b.dataset.j; stellenTab(); }); });
    sortierbar($(".cms-stl", body), function (ord) { var s2 = stl(); s2.liste = umordnen(s2.liste, ord); stlSetzen(s2); stellenTab(); });
    if (stlSel === "__lehre") return lehreEditor();
    var j = s.liste.filter(function (x) { return x.id === stlSel; })[0];
    if (j) stlEditor(j); else $(".cms-edit", body).innerHTML = '<p class="cms-leer">Stelle links auswählen oder eine neue erfassen.</p>';
  }
  function stlEditor(j) {
    var box = $(".cms-edit", body);
    function aendern(k, v) { var s = stl(), x = s.liste.filter(function (y) { return y.id === j.id; })[0]; if (v === false && k === "aus") delete x[k]; else x[k] = v; stlSetzen(s); j = x; }
    box.innerHTML = '<div class="cms-ed-kopf"><div><span class="eyebrow">Stelle</span><h2>' + esc(j.label || "Neue Stelle") + "</h2></div>" +
      '<div class="cms-ed-aktion"><a class="cms-btn ghost" href="karriere.html#stellen" target="_blank" rel="noopener">Seite «Karriere» ↗</a><button type="button" class="cms-btn ghost" data-loeschen>Löschen</button></div></div>' +
      sek("Status", '<div class="cms-seg" data-offen><button type="button" data-v="1" aria-pressed="' + !!j.offen + '">Offene Stelle – wir suchen aktiv</button><button type="button" data-v="0" aria-pressed="' + !j.offen + '">Nur Initiativbewerbung</button></div>' +
        '<p class="cms-hilfe">' + (j.offen ? "Erscheint mit «Offene Stelle». Tipp: zusätzlich eine Meldung unter «Aktuell» schreiben." : "Erscheint mit dem Hinweis, dass die Stelle zurzeit nicht aktiv besetzt wird.") + "</p>" +
        '<label class="cms-chk"><input type="checkbox" data-s="aus"' + (j.aus ? " checked" : "") + "> Auf der Website ausblenden</label>") +
      sek("Angaben", '<div class="cms-grid">' +
        feld("Bezeichnung (Liste und Betreff der Bewerbung)", '<input class="cms-in" data-pflicht="Die Bezeichnung" data-s="label" value="' + esc(j.label || "") + '" placeholder="z. B. Projektleiter/-in">') +
        feld("Titel im Text", '<input class="cms-in" data-s="titel" value="' + esc(j.titel || "") + '" placeholder="z. B. Projektleiter / Projektleiterin">') +
        feld("Pensum", '<input class="cms-in" data-s="pensum" value="' + esc(j.pensum || "") + '" placeholder="z. B. 80–100%">') +
        feld("Referenz", '<input class="cms-in" data-s="ref" value="' + esc(j.ref || "") + '" placeholder="z. B. HP-PJL-2701">') +
        feld("Kontakt", '<input class="cms-in" data-s="kontakt" value="' + esc(j.kontakt || "") + '">') + "</div>") +
      sek("Text", '<p class="cms-hilfe">Ein Absatz pro Feld: Profil, «Wir sind keine Planfabrik …», «Wir bieten Ihnen …», Bewerbung. Keine Altersangaben.</p><ul class="cms-zeilen gross cms-abs"></ul><button type="button" class="cms-btn ghost" data-plus-abs>+ Absatz</button>') +
      sek("Englisch", enListe([j.label, j.titel, j.pensum].concat(j.abschnitte || [])));
    function absaetze() {
      var ul = $(".cms-abs", box), a = j.abschnitte || [];
      ul.innerHTML = a.map(function (t, i) { return '<li data-i="' + i + '"><span class="cms-griff" title="Ziehen zum Sortieren">⋮⋮</span><textarea class="cms-in" rows="4" data-abs="' + i + '">' + esc(t) + '</textarea><div class="cms-mini"><button type="button" data-schieb="-1">↑</button><button type="button" data-schieb="1">↓</button><button type="button" data-weg title="Entfernen">✕</button></div></li>'; }).join("");
      sortierbar(ul, function (ord) { aendern("abschnitte", umordnen(j.abschnitte, ord)); absaetze(); });
      $$("[data-abs]", ul).forEach(function (t) { t.addEventListener("change", function () { var a2 = j.abschnitte.slice(); a2[+t.dataset.abs] = t.value; aendern("abschnitte", a2); }); });
      $$("[data-weg]", ul).forEach(function (b) { b.addEventListener("click", function () { var a2 = j.abschnitte.slice(); a2.splice(+b.closest("li").dataset.i, 1); aendern("abschnitte", a2); absaetze(); }); });
    }
    absaetze();
    $("[data-plus-abs]", box).addEventListener("click", function () { aendern("abschnitte", (j.abschnitte || []).concat([""])); absaetze(); var l = $$(".cms-abs textarea", box); l[l.length - 1].focus(); });
    $$("[data-s]", box).forEach(function (inp) { inp.addEventListener("change", function () {
      var k = inp.dataset.s; aendern(k, inp.type === "checkbox" ? inp.checked : inp.value.trim());
      if (k === "label" || k === "aus" || k === "pensum") { var y = window.scrollY; stellenTab(); window.scrollTo(0, y); }
    }); });
    $$("[data-offen] button", box).forEach(function (b) { b.addEventListener("click", function () { aendern("offen", b.dataset.v === "1"); stellenTab(); }); });
    $("[data-loeschen]", box).addEventListener("click", function () {
      if (!confirm("Stelle «" + (j.label || "ohne Bezeichnung") + "» löschen? (Ausblenden geht auch.)")) return;
      var s = stl(); s.liste = s.liste.filter(function (x) { return x.id !== j.id; }); stlSetzen(s); stlSel = null; stellenTab();
    });
    enFelder(box);
  }
  function lehreEditor() {
    var box = $(".cms-edit", body), l = stl().lehre, g = l.gespraeche || ["", ""];
    box.innerHTML = '<div class="cms-ed-kopf"><div><span class="eyebrow">Lehrlingsausbildung</span><h2>Lehrstelle Zeichner/-in EFZ</h2></div><div class="cms-ed-aktion"><a class="cms-btn ghost" href="karriere.html#lehrstelle" target="_blank" rel="noopener">Seite «Karriere» ↗</a></div></div>' +
      sek("Termine", '<div class="cms-grid">' + feld("Lehrbeginn", '<input class="cms-in" type="month" data-l="beginn" value="' + esc(l.beginn) + '">', 2) +
        feld("Bewerbungsgespräche von", '<input class="cms-in" type="month" data-l="g0" value="' + esc(g[0]) + '">') + feld("bis", '<input class="cms-in" type="month" data-l="g1" value="' + esc(g[1]) + '">') + "</div>" +
        '<p class="cms-hilfe">Ändert Titel und Texte auf der Seite «Karriere» (deutsch und englisch). Eine Meldung unter «Aktuell» zur Lehrstelle bitte dort selbst anpassen.</p>');
    $$("[data-l]", box).forEach(function (inp) { inp.addEventListener("change", function () {
      var s = stl(), k = inp.dataset.l; if (!inp.value) return;
      if (k === "beginn") s.lehre.beginn = inp.value; else { s.lehre.gespraeche = (s.lehre.gespraeche || ["", ""]).slice(); s.lehre.gespraeche[k === "g0" ? 0 : 1] = inp.value; }
      stlSetzen(s); var y = window.scrollY; stellenTab(); window.scrollTo(0, y);
    }); });
  }

  /* ================= Veröffentlichen ================= */
  function token() { try { return sessionStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; } }
  // Prüfung vor dem Veröffentlichen: Fehler sperren das Veröffentlichen, Hinweise nicht
  function pruefen() {
    var out = [], sichtbar = function (id) { return !ov(id).versteckt && (byId[id] || istNeu(id)); };
    function f(stufe, id, t, w) { out.push(Object.assign({ stufe: stufe, id: id, t: t }, w)); }
    KONF.forEach(function (x, i) { var k = konfliktText(x); f("fehler", null, k.t, { tab: k.tab, sel: k.sel, name: k.name, konflikt: i }); });
    alleIds().filter(function (id) { return geaendert(id) && !ov(id).versteckt; }).forEach(function (id) {
      var n = wert(id, "name"), bi = wert(id, "bilder").filter(function (x) { return !x.aus; }), fa = wert(id, "facts") || [], de = wert(id, "desc") || [];
      if (!String(n || "").trim()) f("fehler", id, "Name fehlt.");
      if (!bi.length) f("fehler", id, "Kein sichtbares Foto – mindestens ein Titelbild nötig (oder Projekt ausblenden).");
      if (istNeu(id) && n === "Neues Projekt") f("fehler", id, "Name ist noch «Neues Projekt».");
      if (!(wert(id, "cats") || []).length) f("hinweis", id, "Keine Kategorie – erscheint in keinem Themenfilter.");
      if (wert(id, "status") === "Realisiert" && !wert(id, "year")) f("hinweis", id, "Realisiert, aber ohne Jahr – fehlt in der Zeitachse.");
      if (!String(wert(id, "ort") || "").trim()) f("hinweis", id, "Ort fehlt.");
      if (istNeu(id) && !wert(id, "geo")) f("hinweis", id, "Kein Standort – erscheint nicht auf der Karte.");
      if (fa.some(function (z) { return !!z[0] !== !!z[1]; })) f("hinweis", id, "Fakten-Zeile ohne Bezeichnung oder Wert – wird weggelassen.");
      if (de.some(function (z) { return z[0] && !z[1]; })) f("hinweis", id, "Beschrieb-Abschnitt ohne Text – wird weggelassen.");
      if ((wert(id, "quellen") || []).some(function (z) { return z[1] && !/^https:\/\//.test(z[1]); })) f("hinweis", id, "Nachweis ohne https-Adresse – wird weggelassen.");
      if (bi.some(function (x) { return UPL[x.src + "-orig.jpg"] && !(x.alt || "").trim(); })) f("fehler", id, "Neues Foto ohne Bildbeschreibung (Alt-Text) – kurz beschreiben, was zu sehen ist.");
      if ((wert(id, "plaene") || []).some(function (x) { return !x.aus && !planArt(x.cap)[0]; })) f("hinweis", id, "Plan ohne Planart (Situation, Grundriss, Schnitt, Ansicht).");
      var en = wert(id, "en") || {}, eq = en._quelle || {};
      if (Object.keys(en._hand || {}).some(function (k) { var d = deVon(id, k); return en._hand[k] === true && d && eq[k] !== d; })) f("hinweis", id, "Englisch prüfen: Der deutsche Text wurde geändert, die englische Übersetzung von Hand noch nicht (unter «Englisch»).");
    });
    var st = DRAFT.startseite || {};
    [["hero", "Startbilder", HERO_STD], ["leiste", "Projektauswahl-Leiste", LEISTE_STD]].forEach(function (x) {
      (st[x[0]] || x[2]).forEach(function (id) {
        if (!sichtbar(id)) f("fehler", null, x[1] + ": «" + (wert(id, "name") || id) + "» ist ausgeblendet oder gelöscht.");
        else if (!wert(id, "bilder").some(function (b) { return !b.aus; })) f("fehler", null, x[1] + ": «" + wert(id, "name") + "» hat kein sichtbares Foto.");
      });
    });
    if ((st.hero || HERO_STD).length < 3) f("hinweis", null, "Startbilder: weniger als 3 Projekte.");
    if (DRAFT.aktuell) akt().filter(function (n) { return !n.aus; }).forEach(function (n) {
      var w = { tab: "aktuell", sel: n.id, name: n.titel || "Meldung ohne Titel" };
      if (!String(n.titel || "").trim()) f("fehler", null, "Titel fehlt.", w);
      if (!/^\d{4}-\d{2}$/.test(n.datum || "")) f("fehler", null, "Datum fehlt.", w);
      if (!String(n.text || "").trim()) f("hinweis", null, "Kein Text.", w);
      if (n.link && !/^(https:\/\/|[a-z0-9-]+\.html)/.test(n.link)) f("fehler", null, "Link ungültig (Seite dieser Website oder https-Adresse).", w);
      if (n.projekt && !(byId[n.projekt] || istNeu(n.projekt))) f("fehler", null, "Verknüpftes Projekt gibt es nicht mehr.", w);
      else if (n.projekt && ov(n.projekt).versteckt) f("hinweis", null, "Verknüpftes Projekt ist ausgeblendet – der Link führt ins Leere.", w);
    });
    if (DRAFT.stellen) {
      stl().liste.filter(function (j) { return !j.aus; }).forEach(function (j) {
        var w = { tab: "stellen", sel: j.id, name: j.label || "Stelle ohne Bezeichnung" };
        if (!String(j.label || "").trim()) f("fehler", null, "Bezeichnung fehlt.", w);
        if (!(j.abschnitte || []).some(function (t) { return t.trim(); })) f("hinweis", null, "Kein Text.", w);
        if (j.offen && !j.ref) f("hinweis", null, "Offene Stelle ohne Referenz.", w);
      });
      var g = stl().lehre.gespraeche || [];
      if (g[0] && g[1] && g[0] > g[1]) f("fehler", null, "Bewerbungsgespräche: «von» liegt nach «bis».", { tab: "stellen", sel: "__lehre", name: "Lehrstelle" });
    }
    return out;
  }
  function pubTab() {
    var ids = alleIds().filter(geaendert), u = Object.keys(UPL);
    var st = JSON.stringify(DRAFT.startseite || {}) !== JSON.stringify(PUB.startseite || {}), se = JSON.stringify(DRAFT.seiten || {}) !== JSON.stringify(PUB.seiten || {});
    var pr = pruefen(), fehler = pr.filter(function (x) { return x.stufe === "fehler"; }).length, offen = ids.length || st || se || bereicheGeaendert().length;
    body.innerHTML = '<div class="cms-pub"><div class="cms-ed-kopf"><div><span class="eyebrow">Veröffentlichen</span><h2>Entwurf prüfen und online stellen</h2></div></div>' +
      sek("Änderungen im Entwurf", (ids.length || st || se || bereicheGeaendert().length ? "<ul class=\"cms-aend\">" + ids.map(function (id) { return "<li><b>" + esc(wert(id, "name")) + "</b> <small>" + esc(id) + (istNeu(id) ? " · neu" : "") + (ov(id).versteckt ? " · ausgeblendet" : "") + "</small></li>"; }).join("") +
        (st ? "<li><b>Startseite</b> <small>Startbilder / Auswahl-Leiste</small></li>" : "") + (se ? "<li><b>Startseite</b> <small>Blöcke</small></li>" : "") + bereicheGeaendert().map(function (b) { return "<li><b>" + b[1] + "</b> <small>" + b[2] + "</small></li>"; }).join("") + "</ul>" : '<p class="cms-hilfe">Keine Änderungen – alles ist veröffentlicht.</p>') +
        (u.length ? '<p class="cms-hilfe">' + u.length + " neue Bilddatei(en) werden mitgeschickt. Sie sind in diesem Browser gesichert, bis sie veröffentlicht sind – aber nur hier, nicht auf anderen Geräten.</p>" : "")) +
      (offen ? sek("Prüfung", pr.length ? '<ul class="cms-pruef">' + pr.map(function (x) { return '<li class="' + x.stufe + '"><i>' + (x.stufe === "fehler" ? "Fehler" : "Hinweis") + "</i><span>" + (x.id || x.tab ? '<button type="button" class="cms-link" data-zu="' + esc(x.id || x.sel) + '" data-zu-tab="' + (x.tab || "projekte") + '">' + esc(x.name || wert(x.id, "name") || x.id) + "</button> " : "") + esc(x.t) + (x.konflikt != null ? ' <span class="cms-konf"><button type="button" class="cms-btn ghost" data-konf="' + x.konflikt + '" data-fremd="1">Neuere Fassung übernehmen</button><button type="button" class="cms-btn ghost" data-konf="' + x.konflikt + '">Meine Fassung behalten</button></span>' : "") + "</span></li>"; }).join("") + "</ul>" +
        (fehler ? '<p class="cms-hilfe">Fehler zuerst beheben – sonst würde die Website unvollständig.</p>' : "") : '<p class="cms-ok">✓ Alles in Ordnung.</p>') : "") +
      sek("Zugang zu GitHub", '<p class="cms-hilfe">Veröffentlichen schreibt einen Commit ins Repository; GitHub baut die Seite danach in rund 3 Minuten neu. Dafür braucht es einen persönlichen Zugangsschlüssel (Fine-grained Token) mit Zugriff nur auf <b>' + REPO.owner + "/" + REPO.name + '</b> und der Berechtigung <b>Contents: Read and write</b> – erstellen unter GitHub → Settings → Developer settings → Fine-grained tokens. Der Schlüssel bleibt nur in diesem Browser-Tab und ist nach dem Schliessen weg (Anleitung: content/cms/ANLEITUNG.md).</p>' +
        '<div class="cms-reihe"><label class="cms-feld breit"><span>Zugangsschlüssel</span><input class="cms-in" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…" data-tok value="' + esc(token()) + '"></label><button type="button" class="cms-btn ghost" data-tok-ok>Schlüssel übernehmen</button></div>' +
        '<details class="cms-test-ein"' + (testmodus() ? " open" : "") + '><summary>Für Tests: Ziel-Branch</summary><p class="cms-hilfe">Nur zum Ausprobieren. Steht hier etwas anderes als <b>' + esc(LIVE) + '</b>, landet das Veröffentlichen dort und nicht auf der Website. Gilt nur in diesem Tab.</p>' +
        '<div class="cms-reihe"><label class="cms-feld breit"><span>Ziel-Branch</span><input class="cms-in" data-ziel spellcheck="false" value="' + esc(ziel()) + '"></label><button type="button" class="cms-btn ghost" data-ziel-ok>Ziel übernehmen</button><button type="button" class="cms-btn ghost" data-ziel-live>Zurück zur Website</button></div></details>') +
      sek("Veröffentlichen", '<div class="cms-reihe"><button type="button" class="cms-btn" data-pub' + (offen && !fehler ? "" : " disabled") + '>Veröffentlichen</button><button type="button" class="cms-btn ghost" data-exp>Entwurf als Datei sichern</button>' +
        '<label class="cms-btn ghost">Entwurf laden<input type="file" accept="application/json" hidden data-imp></label><button type="button" class="cms-btn ghost" data-weg-alle>Ganzen Entwurf verwerfen</button></div><div class="cms-pub-log" aria-live="polite"></div>') +
      sek("Frühere Veröffentlichungen", '<p class="cms-hilfe">Eine frühere Fassung zurückholen: Sie wird als Entwurf geladen und erst online, wenn Sie danach «Veröffentlichen» drücken.</p><button type="button" class="cms-btn ghost" data-vers>Liste laden</button><ul class="cms-vers"></ul>') + "</div>";
    $("[data-tok-ok]", body).addEventListener("click", function () {
      var v = $("[data-tok]", body).value.trim();
      if (v && !/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(v)) { meldung("Das sieht nicht wie ein GitHub-Zugangsschlüssel aus (beginnt mit «github_pat_»). Bitte ganz kopieren, ohne Leerzeichen.", true); return; }
      try { sessionStorage.setItem(TOKEN_KEY, v); } catch (e) {}
      meldung(v ? "Schlüssel für diesen Tab übernommen." : "Schlüssel entfernt.");
    });
    function zielSetzen(v) {
      if (!/^[A-Za-z0-9._\/-]{1,100}$/.test(v) || /\.\.|^\/|\/$/.test(v)) { meldung("Ungültiger Branch-Name.", true); return; }
      try { if (v === LIVE) sessionStorage.removeItem(ZIEL_KEY); else sessionStorage.setItem(ZIEL_KEY, v); } catch (e) {}
      meldung(v === LIVE ? "Ziel ist wieder die Website." : "Testmodus: Veröffentlichen geht auf «" + v + "».", v !== LIVE); zeichnen();
    }
    $("[data-ziel-ok]", body).addEventListener("click", function () { zielSetzen($("[data-ziel]", body).value.trim()); });
    $("[data-ziel-live]", body).addEventListener("click", function () { zielSetzen(LIVE); });
    $$("[data-zu]", body).forEach(function (b) { b.addEventListener("click", function () {
      tab = b.dataset.zuTab; if (tab === "aktuell") aktSel = b.dataset.zu; else if (tab === "stellen") stlSel = b.dataset.zu; else aktuell = b.dataset.zu; zeichnen();
    }); });
    $("[data-exp]", body).addEventListener("click", function () { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(DRAFT, null, 2)], { type: "application/json" })); a.download = "cms-entwurf-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); if (u.length) meldung("Hinweis: neue Bilder sind in der Datei nicht enthalten.", true); });
    $("[data-imp]", body).addEventListener("change", function (e) { var f = e.target.files[0]; if (!f) return; f.text().then(function (t) { try { var j = JSON.parse(t); if (!j.projekte) throw 0; DRAFT = j; speichern(); meldung("Entwurf geladen."); pubTab(); } catch (x) { meldung("Diese Datei ist kein CMS-Entwurf. Bitte eine Datei wählen, die mit «Entwurf als Datei sichern» erstellt wurde.", true); } }); });
    $("[data-weg-alle]", body).addEventListener("click", function () { if (!confirm("Den ganzen Entwurf verwerfen? Veröffentlichte Inhalte bleiben unverändert.")) return; DRAFT = clone(PUB); UPL = {}; dateienLeeren(); speichern(); pubTab(); });
    $("[data-pub]", body).addEventListener("click", veroeffentlichen);
    $("[data-vers]", body).addEventListener("click", versionen);
    $$("[data-konf]", body).forEach(function (b) { b.addEventListener("click", function () { konfliktLoesen(+b.dataset.konf, !!b.dataset.fremd); }); });
  }
  function gh(pfad, opt) {
    opt = opt || {};
    return fetch("https://api.github.com/repos/" + REPO.owner + "/" + REPO.name + pfad, { method: opt.method || "GET", headers: { Authorization: "Bearer " + token(), Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, body: opt.body ? JSON.stringify(opt.body) : undefined })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j && j.message) || ("HTTP " + r.status)); return j; }); });
  }
  /* ---------- Frühere Versionen ---------- */
  function datumZeit(d) { try { return new Date(d).toLocaleString("de-CH", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return d; } }
  function versionen() {
    var ul = $(".cms-vers", body);
    if (!token()) { meldung("Für die Liste braucht es den Zugangsschlüssel (oben eintragen).", true); return; }
    ul.innerHTML = '<li class="cms-hilfe">Lade …</li>';
    gh("/commits?sha=" + encodeURIComponent(ziel()) + "&path=assets/data/cms.json&per_page=15").then(function (liste) {
      ul.innerHTML = liste.map(function (c, i) {
        return '<li><span><b>' + esc(datumZeit(c.commit.author.date)) + "</b><small>" + esc(c.commit.message.split("\n")[0]) + " · " + esc(c.commit.author.name) + "</small></span>" +
          (i === 0 ? '<i class="tag">aktuell online</i>' : '<button type="button" class="cms-btn ghost" data-zurueck="' + esc(c.sha) + '" data-wann="' + esc(datumZeit(c.commit.author.date)) + '">Diese Version wiederherstellen</button>') + "</li>";
      }).join("") || '<li class="cms-hilfe">Noch keine Veröffentlichungen.</li>';
      $$("[data-zurueck]", ul).forEach(function (b) { b.addEventListener("click", function () {
        if (!confirm("Die Fassung vom " + b.dataset.wann + " als Entwurf laden?\n\nIhr jetziger Entwurf wird dabei ersetzt. Online geht sie erst, wenn Sie danach «Veröffentlichen» drücken.")) return;
        gh("/contents/assets/data/cms.json?ref=" + encodeURIComponent(b.dataset.zurueck)).then(function (j) {
          var alt = JSON.parse(decodeURIComponent(escape(atob(String(j.content || "").replace(/\s/g, "")))));
          ["projekte", "neu", "startseite", "seiten"].forEach(function (k) { if (!alt[k]) alt[k] = {}; });
          DRAFT = alt; speichern(); pubTab(); meldung("Fassung vom " + b.dataset.wann + " ist jetzt der Entwurf. Prüfen und dann «Veröffentlichen».");
        }).catch(function (e) { meldung("Diese Fassung konnte nicht geladen werden: " + fehlerText(e), true); });
      }); });
    }).catch(function (e) { ul.innerHTML = ""; meldung("Liste konnte nicht geladen werden: " + fehlerText(e), true); });
  }
  function fehlerText(e) {
    var t = String((e && e.message) || e);
    if (/Bad credentials|401/.test(t)) return "der Zugangsschlüssel ist ungültig oder abgelaufen – einen neuen erstellen (Anleitung) und oben eintragen.";
    if (/Not Found|404|Resource not accessible|403/.test(t)) return "der Zugangsschlüssel hat keinen Zugriff darauf – Rechte prüfen (Anleitung, Abschnitt «Einmalig einrichten»).";
    if (/not a fast forward|422/.test(t)) return "inzwischen wurde etwas anderes veröffentlicht – einfach nochmals «Veröffentlichen» drücken.";
    if (/Failed to fetch|NetworkError|Load failed/.test(t)) return "keine Verbindung zum Internet oder zu GitHub – Verbindung prüfen und nochmals versuchen.";
    return t;
  }
  /* ---------- Rückmeldung nach dem Veröffentlichen: Bau auf GitHub, dann online ---------- */
  var LAUF_KEY = "apb-cms-lauf", laufT = null;
  function laufStarten(l) { try { sessionStorage.setItem(LAUF_KEY, JSON.stringify(l)); } catch (e) {} laufPruefen(); }
  function laufZeigen(art, html) { var b = $(".cms-lauf", root); b.hidden = !art; b.className = "cms-lauf " + (art || ""); b.innerHTML = html || ""; var x = $("[data-lauf-zu]", b); if (x) x.addEventListener("click", function () { try { sessionStorage.removeItem(LAUF_KEY); } catch (e) {} laufZeigen(""); }); }
  function laufPruefen() {
    clearTimeout(laufT);
    var l = null; try { l = JSON.parse(sessionStorage.getItem(LAUF_KEY) || "null"); } catch (e) {}
    if (!l) return laufZeigen("");
    var zu = ' <button type="button" class="cms-link" data-lauf-zu>Ausblenden</button>', min = Math.round((Date.now() - l.zeit) / 60000);
    var weiter = function (ms) { laufT = setTimeout(laufPruefen, ms || 10000); };
    var online = function () {
      if (l.ziel !== LIVE) return laufZeigen("ok", "✓ Im Test-Branch «" + esc(l.ziel) + "» gespeichert (Testmodus – die Website ändert sich nicht)." + zu);
      fetch("assets/data/cms.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
        if (j.stand === l.stand) laufZeigen("ok", '✓ Ihre Änderungen sind online. <a href="index.html" target="_blank" rel="noopener">Live ansehen ↗</a>' + zu);
        else { laufZeigen("laeuft", "Fast fertig – die Website wird gerade ausgeliefert …"); weiter(8000); }
      }).catch(function () { weiter(); });
    };
    if (min > 30) return laufZeigen("fehler", "Die Aktualisierung dauert ungewöhnlich lange (über 30 Minuten). Bitte Dominik Bescheid geben." + zu);
    gh("/actions/runs?branch=" + encodeURIComponent(l.ziel) + "&per_page=10").then(function (j) {
      var runs = (j.workflow_runs || []).filter(function (x) { return new Date(x.created_at).getTime() >= l.zeit - 60000; });
      var neu = runs[0];
      if (!neu) { if (l.ziel !== LIVE) return online(); laufZeigen("laeuft", "Website wird aktualisiert … (wartet auf GitHub)"); return weiter(); }
      if (neu.status !== "completed") { laufZeigen("laeuft", "Website wird aktualisiert … (" + (neu.status === "queued" ? "in der Warteschlange" : "wird gebaut") + ", seit " + min + " Min.)"); return weiter(); }
      if (neu.conclusion === "success") return online();
      if (neu.conclusion === "cancelled") { laufZeigen("laeuft", "Website wird aktualisiert … (neuer Durchgang)"); return weiter(); }
      laufZeigen("fehler", "Die Website konnte nicht neu gebaut werden. Ihre Änderungen sind gespeichert, aber noch nicht online. Bitte Dominik Bescheid geben – " +
        '<a href="' + esc(/^https:\/\/github\.com\//.test(neu.html_url || "") ? neu.html_url : "https://github.com/" + REPO.owner + "/" + REPO.name + "/actions") + '" target="_blank" rel="noopener">Protokoll ↗</a>.' + zu);
    }).catch(function () {   // Schlüssel ohne Leserecht für «Actions»: nur noch prüfen, ob es online ist
      laufZeigen("laeuft", "Website wird aktualisiert … (seit " + min + " Min.)"); online();
    });
  }
  function b64(blob) { return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).split(",")[1]); }; fr.readAsDataURL(blob); }); }
  function utf8b64(t) { return btoa(unescape(encodeURIComponent(t))); }
  function veroeffentlichen() {
    var log = $(".cms-pub-log", body), knopf = $("[data-pub]", body);
    function l(t) { log.insertAdjacentHTML("beforeend", "<p>" + esc(t) + "</p>"); }
    if (!token()) { meldung("Bitte zuerst den Zugangsschlüssel eintragen und «Schlüssel übernehmen» drücken.", true); return; }
    // nur Bilder mitschicken, die im Entwurf noch verwendet werden
    var benutzt = {}; alleIds().forEach(function (id) { wert(id, "bilder").concat(wert(id, "plaene")).forEach(function (x) { benutzt[x.src] = 1; }); }); akt().forEach(function (n) { if (n.bild) benutzt[n.bild] = 1; });
    var dateien = Object.keys(UPL).filter(function (p) { return benutzt[p.replace(/-orig\.(jpg|png)$/, "")]; });
    var aus = null, remote = null, KF = { konflikt: true };
    function ausMachen() { aus = clone(DRAFT); aus._hinweis = PUB._hinweis || "Änderungen aus dem CMS (cms.html)."; aus.version = 1; aus.stand = new Date().toISOString(); }
    ausMachen();
    if (pruefen().some(function (x) { return x.stufe === "fehler"; })) { meldung("Zuerst die Fehler unter «Prüfung» beheben.", true); return; }
    knopf.disabled = true; pubLaeuft = true; log.innerHTML = ""; l("Verbinde mit GitHub …");
    var basis, baum;
    // zuerst den aktuellen Stand holen: inzwischen Veröffentlichtes (anderer Browser, automatisches Englisch) nicht überschreiben
    gh("/contents/assets/data/cms.json?ref=" + encodeURIComponent(ziel())).then(function (j) {
      try { remote = JSON.parse(decodeURIComponent(escape(atob(String(j.content || "").replace(/\s/g, ""))))); } catch (e) { return; }
      if (JSON.stringify(remote) !== JSON.stringify(PUB)) {
        var k = nachfuehren(PUB, remote, DRAFT); PUB = Object.assign({ projekte: {}, neu: {}, startseite: {}, seiten: {} }, remote); basisMerken(); speichern();
        if (k.length) { konflikteDazu(k); throw KF; }
        l("Inzwischen Veröffentlichtes übernommen."); ausMachen();
      }
      enUebernehmen(remote, aus);
    }, function (e) { if (e === KF) throw e; })
      .then(function () { return gh("/git/ref/heads/" + encodeURIComponent(ziel())); }).then(function (r) { basis = r.object.sha; return gh("/git/commits/" + basis); })
      .then(function (c) { baum = c.tree.sha; l(dateien.length ? dateien.length + " Bild(er) hochladen …" : "Änderungen vorbereiten …");
        return dateien.reduce(function (pr, pfad) { return pr.then(function (acc) { return b64(UPL[pfad]).then(function (d) { return gh("/git/blobs", { method: "POST", body: { content: d, encoding: "base64" } }); }).then(function (bl) { acc.push({ path: pfad, mode: "100644", type: "blob", sha: bl.sha }); l("✓ " + pfad.split("/").pop()); return acc; }); }); }, Promise.resolve([])); })
      .then(function (eintraege) { return gh("/git/blobs", { method: "POST", body: { content: utf8b64(JSON.stringify(aus, null, 1)), encoding: "base64" } }).then(function (bl) { eintraege.push({ path: "assets/data/cms.json", mode: "100644", type: "blob", sha: bl.sha }); return gh("/git/trees", { method: "POST", body: { base_tree: baum, tree: eintraege } }); }); })
      .then(function (t) { return gh("/git/commits", { method: "POST", body: { message: "CMS: Inhalte aktualisiert (" + anzahlAenderungen() + " Änderungen" + (dateien.length ? ", " + dateien.length + " Bilder" : "") + ")", tree: t.sha, parents: [basis] } }); })
      .then(function (c) { return gh("/git/refs/heads/" + encodeURIComponent(ziel()), { method: "PATCH", body: { sha: c.sha } }).then(function () { return c; }); })
      .then(function (c) {
        pubLaeuft = false; PUB = clone(aus); DRAFT = clone(aus); UPL = {}; dateienLeeren(); speichern(); basisMerken();
        l("Gespeichert. Die Website wird jetzt neu gebaut – den Stand sehen Sie oben im gelben bzw. grünen Balken.");
        meldung("Veröffentlicht. Die Website wird jetzt aktualisiert (rund 3 Minuten).");
        laufStarten({ sha: c.sha, stand: aus.stand, zeit: Date.now(), ziel: ziel() });
      })
      .catch(function (e) {
        pubLaeuft = false;
        if (e === KF) { pubTab(); meldung("Nicht veröffentlicht: Jemand anderes hat inzwischen dieselben Dinge geändert. Bitte unter «Prüfung» entscheiden, welche Fassung gilt.", true); return; }
        l("Nicht veröffentlicht: " + fehlerText(e));
        knopf.disabled = false; meldung("Veröffentlichen hat nicht geklappt – Grund steht unten. Ihr Entwurf bleibt erhalten.", true);
      });
  }

  /* ---------- Start ---------- */
  var dr = document.createElement("datalist"); dr.id = "cms-rollen"; dr.innerHTML = Object.keys(D.projects.reduce(function (a, p) { (p.team || []).forEach(function (t) { a[t[0]] = 1; }); return a; }, {})).sort().map(function (f) { return '<option value="' + esc(f) + '">'; }).join(""); document.body.appendChild(dr);
  var dl = document.createElement("datalist"); dl.id = "cms-fakten"; dl.innerHTML = FAKTEN.map(function (f) { return '<option value="' + f + '">'; }).join(""); document.body.appendChild(dl);
  $("[data-cms-out]", root).addEventListener("click", function () { document.dispatchEvent(new Event("cms-logout")); });
  function los() { laden().then(function () { zeichnen(); laufPruefen(); }); }
  if (document.documentElement.classList.contains("cms-on")) los(); else document.addEventListener("cms-login", los, { once: true });
});
