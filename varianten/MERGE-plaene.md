# Merge-Notiz: Plandarstellung (Thread «Pläne auf der Website verbessern», 19.12.2026)

Status: **bereits im Hauptbranch** `claude/apb-website-redesign-jmiwyv` (von Dominik freigegeben, Variante «hell auf dunkel, ohne Feld»).

## Commits
- `9aa3f38` Vorschau `varianten/plaene/` angelegt (inzwischen wieder entfernt)
- `e332d49` Übernahme auf Hauptseite + Vorschau entfernt

## Eigentliche Änderung (nur `assets/css/style.css`)
- `.plan-img`: `background: #fff` entfernt
- neu: `.plan-img img, .lb-plans .lb-stage img, .lb-plans .lb-thumbs img { filter: invert(1) hue-rotate(180deg) brightness(1.7) sepia(.08); mix-blend-mode: lighten; }`
- Zeile `.lb-plans .lb-stage { background: #fff; }` entfernt

Alle übrigen Dateien in `e332d49` (*.html, en/*) sind nur neu gebaut (CSS-Hash `?v=`). Bei Konflikten: CSS-Änderung oben behalten und einfach neu bauen.
Plandateien (`assets/img/p2/*/plan-*.webp`) sind unverändert, CMS-Vorschauen (`.cms-*.plan`) nicht betroffen.
