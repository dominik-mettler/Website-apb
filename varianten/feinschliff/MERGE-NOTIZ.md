# Merge-Notiz: UI-Feinschliff und Silbentrennung (Thread-Session, 18./19.12.2026)

Stand: alles ist bereits auf `claude/apb-website-redesign-jmiwyv` (keine offenen Änderungen). Nur diese Notiz liegt auf `claude/project-thread-b99bhu`.

## Commits auf dem Hauptbranch
- `ffbd3d5` UI-Feinschliff (Punkte 4–7 aus OFFENE-PUNKTE.md)
- `b18897b` Titel ohne automatische Silbentrennung, ≤380px Titel 36px
- `de71349` Kontakt-Block ohne Silbentrennung
- `3cb6d34` Merge mit Variante «edel» (62b192b), ohne Konflikte

## Geänderte Dateien
- `assets/css/style.css` (einzige inhaltliche Datei):
  - `.media::after, .gallery figure::after` – 1px Bildkante rgba(237,235,230,.09)
  - `svg[viewBox="0 0 16 16"][stroke] *` – Icons 1,5px, non-scaling-stroke
  - `.rv` bei Text (h1–h4, p, span, a, li, .stat) – blur(6px) beim Einblenden; reduced-motion: filter none
  - Verläufe `.hero::after`, `.p-hero::after`, `.themes-view figcaption`, `.mo::after` – mehr Zwischenstufen
  - `hyphens: manual` statt auto bei `.next-project .display, .p-hero h1, .hero-title h1, .cta .display`
  - `@media (max-width: 380px) .p-hero h1, .hero-title h1 { font-size: 36px }`
- `content/OFFENE-PUNKTE.md` – Stand UI-Feinschliff (eine Zeile)
- alle HTML-Seiten: nur Cache-Parameter `style.css?v=…` durch build.py

## Beim Zusammenführen beachten
- Neue Varianten, die eigenes CSS mitbringen: kein `hyphens: auto` verwenden (Dominik will keine Trennung wie «Fla-mingo»).
- Geprüft: alle Seiten DE/EN bei 360–1920px, keine automatische Trennung, keine zu breiten Titelwörter.
