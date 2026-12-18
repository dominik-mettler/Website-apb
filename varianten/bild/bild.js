(function () {
  var V = ["Startbild frei, Titel klein", "Kleine, sachliche Schrift", "Projekte als grosse Bildfolge", "Projektseite: Bild frei, grosse Galerie", "Weniger Effekte"];
  var K = "apb-bild", h = document.documentElement, an;
  try { an = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  if (!an || an.length !== V.length) an = V.map(function () { return true; });
  function set() { an.forEach(function (v, i) { h.classList.toggle("b" + (i + 1), v); }); try { localStorage.setItem(K, JSON.stringify(an)); } catch (e) {} }
  set();
  function hoch() { document.querySelectorAll(".gallery figure img").forEach(function (m) { if (+m.getAttribute("height") > +m.getAttribute("width")) m.parentNode.classList.add("hoch"); }); }
  document.addEventListener("DOMContentLoaded", function () {
    hoch(); new MutationObserver(hoch).observe(document.body, { childList: true, subtree: true });
    var d = document.createElement("div"); d.className = "b-tafel" + (matchMedia("(max-width: 700px)").matches ? " zu" : "");
    d.innerHTML = "<b>Vorschau «Bilder gross» – Vorschläge</b>" + V.map(function (v, i) { return '<label><input type="checkbox" data-i="' + i + '"' + (an[i] ? " checked" : "") + "><span>" + (i + 1) + "</span>" + v + "</label>"; }).join("") +
      '<div class="z"><button data-a="1">alle an</button><button data-a="0">alle aus</button><a href="varianten/bild/index.html">Start</a><a href="varianten/bild/projekte.html">Projekte</a><a href="varianten/bild/projekt.html">Projektseite</a><button data-zu>–</button></div>';
    document.body.appendChild(d);
    d.addEventListener("change", function (e) { an[+e.target.dataset.i] = e.target.checked; set(); });
    d.addEventListener("click", function (e) {
      var a = e.target.dataset.a; if (a != null) { an = an.map(function () { return a === "1"; }); d.querySelectorAll("input").forEach(function (c) { c.checked = a === "1"; }); set(); }
      if (e.target.hasAttribute("data-zu")) d.classList.add("zu");
    });
    d.querySelector("b").addEventListener("click", function () { d.classList.remove("zu"); });
  });
})();
