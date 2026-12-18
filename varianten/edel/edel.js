(function () {
  var V = [["Rubriken nummeriert statt «///»"], ["Eckig statt Pillen"], ["Titel leicht (Light)"], ["Kennzahlen als Masskette"], ["Karte einfarbig"], ["Ein Grund, Haarlinien"], ["Projektnummern"], ["Achslinien im Hintergrund"]];
  var K = "apb-edel", h = document.documentElement, an;
  try { an = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  if (!an) an = V.map(function () { return true; });
  var schmal = matchMedia("(max-width: 700px)").matches;
  function set() { an.forEach(function (v, i) { h.classList.toggle("p" + (i + 1), v); }); try { localStorage.setItem(K, JSON.stringify(an)); } catch (e) {} }
  set();
  function nr() { document.querySelectorAll(".card h3").forEach(function (t) { if (t.querySelector(".pv-nr")) return; var m = (t.closest("a").getAttribute("href") || "").match(/projekt-(\d+)/); if (m) { var s = document.createElement("span"); s.className = "pv-nr"; s.textContent = m[1]; t.prepend(s); } }); }
  document.addEventListener("DOMContentLoaded", function () {
    nr(); new MutationObserver(nr).observe(document.body, { childList: true, subtree: true });
    var d = document.createElement("div"); d.className = "edel-tafel" + (schmal ? " zu" : "");
    d.innerHTML = "<b>Vorschau «edler» – Vorschläge</b>" + V.map(function (v, i) { return '<label><input type="checkbox" data-i="' + i + '"' + (an[i] ? " checked" : "") + "><span>" + (i + 1) + "</span>" + v[0] + "</label>"; }).join("") +
      '<div class="z"><button data-a="1">alle an</button><button data-a="0">alle aus</button><a href="varianten/edel/index.html">Start</a><a href="varianten/edel/projekte.html">Projekte</a><button data-zu>–</button></div>';
    document.body.appendChild(d);
    d.addEventListener("change", function (e) { an[+e.target.dataset.i] = e.target.checked; set(); });
    d.addEventListener("click", function (e) {
      var a = e.target.dataset.a; if (a != null) { an = an.map(function () { return a === "1"; }); d.querySelectorAll("input").forEach(function (c) { c.checked = a === "1"; }); set(); }
      if (e.target.hasAttribute("data-zu")) d.classList.add("zu");
    });
    d.querySelector("b").addEventListener("click", function () { d.classList.remove("zu"); });
  });
})();
