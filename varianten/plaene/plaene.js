(function () {
  var V = ["Heute (weisse Felder)", "Hell auf Dunkel, ohne Feld", "Hell auf Dunkel, dunkles Feld", "Gedämpftes Papier"];
  var K = "apb-plaene", h = document.documentElement, w = 1;
  try { var s = localStorage.getItem(K); if (s != null) w = +s; } catch (e) {}
  function set() { V.forEach(function (_, i) { h.classList.toggle("v" + i, i === w); }); try { localStorage.setItem(K, w); } catch (e) {} }
  set();
  document.addEventListener("DOMContentLoaded", function () {
    var d = document.createElement("div"); d.className = "pl-tafel";
    d.innerHTML = "<b>Vorschau Pläne</b>" + V.map(function (v, i) { return '<label><input type="radio" name="pl" value="' + i + '"' + (i === w ? " checked" : "") + "><span>" + i + "</span>" + v + "</label>"; }).join("") +
      '<div class="z"><a href="varianten/plaene/333.html#plaene">Flamingo</a><a href="varianten/plaene/329.html#plaene">Aesch Maur</a></div>';
    document.body.appendChild(d);
    if (location.hash === "#plaene") setTimeout(function () { var x = document.querySelector(".p-plans"); if (x) x.scrollIntoView(); }, 900);
    d.addEventListener("change", function (e) { w = +e.target.value; set(); });
  });
})();
