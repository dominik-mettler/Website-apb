/* Variante «Plan»: Planverzeichnis, Blätter, Schnitt-Schalter – Daten aus der Hauptseite (assets/js/data.js) */
(function () {
  "use strict";
  var D = window.APB || { projects: [], cats: [] }, R = "../../";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var KAT = {}; D.cats.forEach(function (c) { KAT[c[0]] = c[1]; });
  function bild(p, i, klein) { if (p.files && p.files[i - 1]) return R + p.files[i - 1] + (klein ? "-s.webp" : ".jpg"); var b = R + (p.base || "assets/img/projects/" + p.id + "/") + String(i).padStart(2, "0"); return b + (klein ? "-s.webp" : ".jpg"); }
  function plan(p, k) { if (p.planfiles && p.planfiles[k - 1]) return R + p.planfiles[k - 1] + "-s.webp"; return R + (p.base || "") + "plan-" + String(k).padStart(2, "0") + "-s.webp"; }
  function seite(p) { return R + (p.url || "projekt.html?p=" + p.id); }
  function fakt(p, k) { var f = (p.facts || []).filter(function (x) { return x[0] === k; })[0]; return f ? f[1] : ""; }
  // bester Plan fürs Verzeichnis: Grundriss vor Situation
  function planIndex(p) { var i = (p.plans || []).findIndex(function (x) { return /Grundriss/.test(x); }); return i > -1 ? i + 1 : (p.plans && p.plans.length ? 1 : 0); }

  /* Schnitt A–A */
  var z = $(".zeichnung"), sch = $(".schalter");
  if (z && sch) sch.addEventListener("click", function () {
    var an = z.getAttribute("data-schnitt") !== "an";
    z.setAttribute("data-schnitt", an ? "an" : "aus"); sch.setAttribute("aria-pressed", an);
    sch.textContent = an ? "Grundriss zeigen" : "Schnitt A–A zeigen";
    $(".planname").textContent = an ? "Längsschnitt" : "Grundriss Erdgeschoss";
  });
  // Röntgenblick: beim Scrollen fährt die Schnittlinie über den Plan und legt darüber das Foto des fertigen Baus frei
  var fl = $(".zeichnung-flaeche");
  function roentgen() { if (!fl || z.getAttribute("data-schnitt") === "an") return; var r = fl.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / (r.height + innerHeight * .25))); fl.style.setProperty("--cut", (k * 100).toFixed(1) + "%"); }
  addEventListener("scroll", roentgen, { passive: true }); roentgen();
  // ein einziger Zeichen-Moment beim Laden: Schnittlinie und Massketten
  requestAnimationFrame(function () { if (z) z.classList.add("zeichnen"); var k = $(".kennzahlen"); if (k) k.classList.add("zeichnen"); });

  /* Planverzeichnis */
  var real = D.projects.filter(function (p) { return p.status === "Realisiert"; }).sort(function (a, b) { return (b.year || 0) - (a.year || 0) || a.name.localeCompare(b.name); });
  var tbody = $(".verzeichnis tbody"), vor = $(".pv-vorschau"), filt = $(".filter"), aktiv = "";
  var genutzt = D.cats.filter(function (c) { return real.some(function (p) { return p.cats.indexOf(c[0]) > -1; }); });
  filt.innerHTML = '<button type="button" data-k="" aria-pressed="true">Alle</button>' + genutzt.map(function (c) { return '<button type="button" data-k="' + c[0] + '" aria-pressed="false">' + esc(c[1]) + "</button>"; }).join("");
  filt.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; aktiv = b.dataset.k; Array.prototype.forEach.call(filt.children, function (x) { x.setAttribute("aria-pressed", x === b); }); zeilen(); });
  function zeige(p) {
    var k = planIndex(p);
    $("img", vor).src = k ? plan(p, k) : bild(p, 1, true); $("img", vor).style.objectFit = k ? "contain" : "cover";
    $("span", vor).textContent = k ? p.plans[k - 1] + " · " + p.name : p.name + " (Foto)";
  }
  var alle = false;
  function zeilen() {
    var l0 = real.filter(function (p) { return !aktiv || p.cats.indexOf(aktiv) > -1; }), l = alle ? l0 : l0.slice(0, 15);
    tbody.innerHTML = l.map(function (p, i) {
      return '<tr data-i="' + real.indexOf(p) + '"><td class="nr">' + esc(p.nr) + '</td><td><a href="' + esc(seite(p)) + '">' + esc(p.name) + '</a></td><td class="ort">' + esc(p.ort) + '</td><td class="nutzung">' + esc(p.cats.map(function (c) { return KAT[c]; }).join(", ")) + '</td><td class="jahr">' + (p.year || "") + "</td></tr>";
    }).join("");
    if (l[0]) zeige(l[0]);
    var mehr = $(".pv-mehr");
    if (!mehr) { mehr = document.createElement("button"); mehr.type = "button"; mehr.className = "pv-mehr"; $(".verzeichnis table").after(mehr); mehr.addEventListener("click", function () { alle = !alle; zeilen(); }); }
    mehr.hidden = l0.length <= 15; mehr.textContent = alle ? "Weniger anzeigen" : "Alle " + l0.length + " Projekte anzeigen";
  }
  tbody.addEventListener("mouseover", function (e) { var tr = e.target.closest("tr"); if (!tr) return; Array.prototype.forEach.call(tbody.children, function (x) { x.classList.toggle("an", x === tr); }); zeige(real[+tr.dataset.i]); });
  tbody.addEventListener("click", function (e) { var tr = e.target.closest("tr"); if (tr && !e.target.closest("a")) location.href = seite(real[+tr.dataset.i]); });
  zeilen();

  /* Ausgewählte Arbeiten als Planblätter (nur Projekte mit Grundriss) */
  var wahl = ["333-kff", "327-sdu", "321-pbv", "325-kjw"].map(function (id) { return D.projects.filter(function (p) { return p.id === id; })[0]; }).filter(Boolean);
  $(".blaetter-liste").innerHTML = wahl.map(function (p) {
    var k = planIndex(p), f = [["Fertigstellung", p.year || fakt(p, "Fertigstellung")], ["Bauherrschaft", fakt(p, "Bauherr")], ["Verfahren", fakt(p, "Verfahren").replace(/\.\s*/, ", ")], ["Kenndaten", fakt(p, "Kenndaten")]].filter(function (x) { return x[1]; });
    return '<a class="blatt-a" href="' + esc(seite(p)) + '"><div class="ba-foto"><img src="' + esc(bild(p, 1, false)) + '" alt="' + esc(p.name + ", " + p.ort) + '" loading="lazy"></div>' +
      '<div class="ba-text"><div class="ba-titel"><h3>' + esc(p.name) + "</h3><p>" + esc(p.ort) + " – " + esc(p.sub) + "</p></div>" +
      (k ? '<div class="ba-plan"><img src="' + esc(plan(p, k)) + '" alt="' + esc(p.plans[k - 1]) + '" loading="lazy"></div>' : "<div></div>") +
      '<dl class="ba-fakten">' + f.map(function (x) { return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl></div></a>";
  }).join("");

  var h = $("[data-heute]"); if (h) h.textContent = new Date().toLocaleDateString("de-CH");
})();
