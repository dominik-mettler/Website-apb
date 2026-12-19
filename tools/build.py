import json, os, re, html
OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '')
jobs = json.load(open(S + 'jobs.json'))

NAV = [('projekte.html', 'Projekte'), ('aktuell.html', 'Aktuell'), ('leistungen.html', 'Leistungen'), ('buero.html', 'Büro'), ('chronik.html', '30 Jahre'), ('karriere.html', 'Karriere'), ('potenzial.html', 'Potenzial')]
MARK_OLD = '''<svg width="126" height="65" viewBox="0 0 252 130" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">  <path pathLength="1" style="--i:1" d="M6 90.5 Q20 89 30 90.2 M28 90 Q30 86.5 32 88 M37 90 Q55 89.6 74 90.4 M79 90.2 L82 90"/>  <path pathLength="1" style="--i:2" d="M84 15.5 Q140 13.5 196 13"/>  <path pathLength="1" style="--i:3" d="M93 5 Q91.5 60 92.5 121"/>  <path pathLength="1" style="--i:4" d="M191 2 Q189 60 191.5 124"/>  <path pathLength="1" style="--i:5" d="M83 118.5 Q140 116 197 116.5 L198 125"/>  <path pathLength="1" style="--i:6" d="M95 21 Q108 33 121.5 47"/>  <path pathLength="1" style="--i:7" d="M188 18 Q181 32 174 45"/>  <path pathLength="1" style="--i:8" d="M120 48.5 Q148 47.6 176 48"/>  <path pathLength="1" style="--i:9" d="M121 46 Q119.5 75 121 104"/>  <path pathLength="1" style="--i:10" d="M172 42 Q171 77 173 112"/>  <path pathLength="1" style="--i:11" d="M99 110 Q110 101 120.5 94"/>  <path pathLength="1" style="--i:12" d="M176 101 Q184 109 192 118"/>  <path pathLength="1" style="--i:13" d="M129 88.5 Q139 88 148 88.3 M137 95.5 Q152 95 168 95.4"/>  <path pathLength="1" style="--i:14" d="M155.5 69 L155.8 78" stroke-width="6.5"/><path pathLength="1" style="--i:15" d="M155.5 79 Q154.8 93 155.8 107"/>  <path pathLength="1" style="--i:16" d="M196 88.5 Q220 88 243 89.5"/></svg>'''

OHNE_EN = {'praesentation.html', '404.html'}
def header(cur, fn=''):
    links = ''.join(f'<a href="{h}"{" aria-current=page" if h == cur else ""}{" class=nav-lock title=\"Interner Bereich mit Login\"" if h == "potenzial.html" else ""}>{t}</a>' for h, t in NAV)
    mlinks = ''.join(f'<li><a href="{h}">{t}</a></li>' for h, t in NAV + [('kontakt.html', 'Kontakt')])
    lang = '' if fn in OHNE_EN else f'<a class="lang" href="en/{fn}" hreflang="en" lang="en" aria-label="EN – English version" title="English version">EN</a>'
    return f'''<a class="skip" href="#main">Zum Inhalt springen</a>
<header class="site-header">
  <div class="wrap">
    <a class="logo" href="index.html" aria-label="apb architekten ag – Startseite"><img class="logo-img" src="assets/img/logo-light.svg" alt="apb architekten ag" width="729" height="126"></a>
    <nav class="nav" aria-label="Hauptnavigation"><button type="button" class="search-btn" aria-label="Suche öffnen" title="Suche (Taste /)"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="7" cy="7" r="5"/><path d="M11 11l4 4"/></svg></button>{links}{lang}<a class="nav-cta" href="kontakt.html"{" aria-current=page" if cur == "kontakt.html" else ""}>Kontakt</a></nav>
    {lang.replace('class="lang"', 'class="lang mobile-only"')}<button type="button" class="search-btn mobile-only" aria-label="Suche öffnen"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="7" cy="7" r="5"/><path d="M11 11l4 4"/></svg></button>
    <button class="menu-btn" type="button" aria-label="Menü" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
  </div>
</header>
<div class="menu" id="menu">
  <ol>{mlinks}</ol>
  <div class="menu-foot"><a href="tel:+41449446080">+41 44 944 60 80</a><a href="mailto:info@apb-architekten.ch">info@apb-architekten.ch</a><span>Seestrasse 110a, 8610 Uster</span></div>
</div>
'''

FOOTER = '''<footer class="site-footer">
  <div class="wrap">
    <div class="top">
      <p class="claim">Präzision.<br>Flexibilität.<br>Professionalität.</p>
      <div class="col"><h2 class="f-h">Atelier</h2>apb architekten ag<br>Seestrasse 110a<br>8610 Uster</div>
      <div class="col"><h2 class="f-h">Kontakt</h2><a href="tel:+41449446080">+41 (0)44 944 60 80</a><br>Fax +41 (0)44 944 60 81<br><a href="mailto:info@apb-architekten.ch">info@apb-architekten.ch</a></div>
      <div class="col"><h2 class="f-h">Schwerpunkte</h2><a href="schulbau.html">Schulbau</a><br><a href="wohnungsbau.html">Wohnungsbau</a><br><a href="oeffentliche-bauten.html">Öffentliche Bauten</a><br><a href="umbau-sanierung.html">Umbau und Sanierung</a></div>
      <div class="col"><h2 class="f-h">Navigation</h2><a href="projekte.html">Projekte</a><br><a href="leistungen.html">Leistungen</a><br><a href="buero.html">Büro &amp; Team</a><br><a href="karriere.html">Karriere</a><br><a href="kontakt.html">Kontakt</a><br><a href="potenzial.html">Potenzial (Login)</a><br><a href="cms.html">CMS (Login)</a></div>
    </div>
    <div class="giant" aria-hidden="true"><img src="assets/img/logo-light.svg" alt="" width="729" height="126" loading="lazy"></div>
    <div class="bottom"><span>© <span data-year>2026</span> apb architekten ag · Mitglied SIA · MINERGIE®-Fachpartner</span><span><a href="impressum.html">Impressum &amp; Datenschutz</a></span></div>
  </div>
</footer>
'''

_paths = re.findall(r'd="([^"]+)"', open(os.path.join(OUT,'assets/img/logo-mark.svg')).read())
def mark(mid):
    ps = ''.join(f'<path pathLength="1" style="--i:{i+1}" d="{d}"/>' for i, d in enumerate(_paths))
    return (f'<svg width="126" height="68" viewBox="0 0 252 135" aria-hidden="true"><defs><mask id="{mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="252" height="135">'
            f'<g fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">{ps}</g></mask></defs>'
            f'<image href="assets/img/logo-mark-light.png" width="252" height="135" mask="url(#{mid})"/></svg>')
MARK = mark('mk-pt')

INTRO_HEAD = "<script>try{if(!sessionStorage.getItem('apb-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro')}catch(e){}</script>"
INTRO = '<div class="intro-ov" role="presentation" hidden><div class="intro-inner"><div class="intro-logo"><img class="intro-png" src="assets/img/logo-light.svg" alt="" width="729" height="126"><div class="intro-mark">' + mark('mk-intro') + '</div></div><div class="intro-year"><b>1996</b> &nbsp;—&nbsp; 2026</div></div><button type="button" class="intro-skip">Überspringen</button></div>\n'

import hashlib
# Vorschau auf GitHub Pages: nicht von Google indexieren lassen (vor Go-live auf False setzen)
# Go-live: APB_LIVE=1 setzen -> Google darf indexieren, alle Adressen zeigen auf www.apb-architekten.ch
PREVIEW = os.environ.get('APB_LIVE') != '1'
BASE_URL = 'https://dominik-mettler.github.io/Website-apb/' if PREVIEW else 'https://www.apb-architekten.ch/'
JSONLD = '''<script type="application/ld+json">{"@context":"https://schema.org","@type":"ProfessionalService","@id":"''' + BASE_URL + '''#org","logo":"''' + BASE_URL + '''assets/img/logo-dark.svg","image":"''' + BASE_URL + '''assets/img/p2/333-kff/01.jpg","areaServed":[{"@type":"AdministrativeArea","name":"Kanton Zürich"},{"@type":"City","name":"Uster"}],"knowsAbout":["Architektur","Bauleitung","Bauherrenberatung","Schulhausbau","Denkmalpflege","MINERGIE"],"priceRange":"CHF","name":"apb architekten ag","description":"Architektur, Planung, Bauleitung und Beratung in Uster und im Kanton Zürich","foundingDate":"1996","url":"https://www.apb-architekten.ch","telephone":"+41 44 944 60 80","faxNumber":"+41 44 944 60 81","email":"info@apb-architekten.ch","address":{"@type":"PostalAddress","streetAddress":"Seestrasse 110a","postalCode":"8610","addressLocality":"Uster","addressRegion":"ZH","addressCountry":"CH"},"geo":{"@type":"GeoCoordinates","latitude":47.348162,"longitude":8.695723},"founder":{"@type":"Person","name":"Peter Brader"},"employee":[{"@type":"Person","name":"Pia Kiebel","jobTitle":"Inhaberin"},{"@type":"Person","name":"Thomas Schinkhof","jobTitle":"Inhaber"}],"memberOf":[{"@type":"Organization","name":"SIA – Schweizerischer Ingenieur- und Architektenverein"}]}</script>'''
def V(path):
    return path + '?v=' + hashlib.md5(open(os.path.join(OUT, path), 'rb').read()).hexdigest()[:8]

def page(fn, cur, title, desc, body, pg, dark=False, leaflet=False, extra_head='', intro=False):
    lf = ''  # Leaflet wird bei Bedarf per JS nachgeladen
    ls = ''
    doc = f'''<!doctype html>
<html lang="de-CH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="theme-color" content="#0c0c0b">
<meta name="color-scheme" content="dark">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:type" content="website">
<meta property="og:image" content="{BASE_URL}assets/img/projects/319-sag/01.jpg">\n{'<meta name="robots" content="noindex, nofollow">' if PREVIEW else ''}\n{JSONLD if pg == 'home' or pg == 'kontakt' else ''}
{'' if fn in OHNE_EN else f'<link rel="canonical" href="{BASE_URL}{fn}"><link rel="alternate" hreflang="de-CH" href="{BASE_URL}{fn}"><link rel="alternate" hreflang="en" href="{BASE_URL}en/{fn}"><link rel="alternate" hreflang="x-default" href="{BASE_URL}{fn}">'}
<link rel="icon" href="assets/img/favicon.png" type="image/png">
<link rel="preload" href="assets/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
{lf}
<link rel="stylesheet" href="{V('assets/css/style.css')}">
{extra_head}
<script>try{{if(sessionStorage.getItem('apb-pt')){{document.documentElement.classList.add('pt-in');sessionStorage.removeItem('apb-pt')}}{'' if not intro else ''}}}catch(e){{}}</script>
{INTRO_HEAD if intro else ''}
{HERO_PRELOAD if intro and HOME_VARIANT == 'A' else ''}
</head>
<body data-page="{pg}"{' class="on-dark"' if dark else ''}>
{INTRO if intro else ''}<div class="pt" aria-hidden="true" hidden><div class="pt-mark">{MARK}</div></div>
{header(cur, fn)}
<main id="main">
{body}
</main>
{FOOTER}
{ls}
<script src="{V('assets/js/data.js')}" defer></script>
<script>window.APB_3D="{V('assets/js/map3d.js')}";</script>
<script src="{V('assets/js/main.js')}" defer></script>
<script src="{V('assets/js/experience.js')}" defer></script>
</body>
</html>
'''
    doc = doc.replace('Alle 39 Projekte', 'Alle %d Projekte' % len(_dat['projects']))
    open(os.path.join(OUT, fn), 'w').write(doc)

def cta(title, label='Kontakt aufnehmen', stone=False):
    return f'''<section class="section{' stone' if stone else ''}">
  <div class="wrap cta">
    <h2 class="display" data-split>{title}</h2>
    <div class="cta-act rv">
      <a class="big-link" href="tel:+41449446080">+41 (0)44 944 60 80</a>
      <a class="big-link" href="mailto:info@apb-architekten.ch">info@apb-architekten.ch</a>
      <a class="btn" href="kontakt.html" style="margin-top:14px">{label}<span class="arr"></span></a>
    </div>
  </div>
</section>'''

ticks = lambda items: '<ul class="ticks">' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'


# ---------------------------------------------------------------- STARTSEITEN-VARIANTEN
# A = Kino (Vollbild-Slider), B = Index (typografische Projektliste), C = Mosaik (Bildraster)
HOME_VARIANT = os.environ.get('HOME_VARIANT', 'A')
HERO_A = """<section class="hero" data-slides="333-kff,319-sag,308-mzu,310-gws,313-gbw,327-sdu" aria-roledescription="Karussell" aria-label="Ausgewählte Projekte">
  <div class="hero-stage"></div>
  <div class="hero-content">
    <div class="wrap">
      <div class="hero-title" aria-live="polite"></div>
      <div class="hero-side">
        <span class="hero-count"></span>
        <div class="hero-ctrl"><button type="button" class="prev" aria-label="Vorheriges Projekt"><span class="arr"></span></button><button type="button" class="pause" aria-label="Automatischen Wechsel anhalten" aria-pressed="false"><span></span></button><button type="button" class="next" aria-label="Nächstes Projekt"><span class="arr"></span></button></div>
      </div>
    </div>
    <div class="wrap"><div class="hero-bars"></div></div>
  </div>
</section>"""
HERO_B = """<section class="ix" data-ids="333-kff,319-sag,310-gws,313-gbw,292-mlw,263-piu,308-mzu,270-bsb" aria-label="Ausgewählte Projekte">
  <div class="ix-bg" aria-hidden="true"></div>
  <div class="wrap">
    <div class="ix-top"><span class="eyebrow" style="color:rgba(255,255,255,.75)">Architektur · Planung · Beratung · Uster</span><span>Seit 1996</span></div>
    <h1 class="sr-only">apb architekten ag – Architektur, Planung und Beratung in Uster</h1>
    <nav class="ix-list" aria-label="Ausgewählte Projekte"></nav>
    <div class="ix-foot"><p>Über 100 realisierte Projekte für private und öffentliche Bauherren im Kanton Zürich.</p><a class="btn light" href="projekte.html">Alle 39 Projekte<span class="arr"></span></a></div>
  </div>
</section>"""
HERO_C = """<section class="mo" aria-label="Projekte">
  <div class="mo-grid"></div>
  <div class="mo-center"><div class="card-box">
    <img src="assets/img/logo-light.svg" alt="apb architekten ag" width="729" height="126">
    <h1>Architektur. Planung. Beratung.<br>Seit 1996 in Uster.</h1>
    <p>Wohnbauten, Schulen, Gemeindehäuser, Bahnhöfe und Pflegeeinrichtungen im Kanton Zürich.</p>
    <div class="acts"><a class="btn light" href="projekte.html">Projekte entdecken<span class="arr"></span></a><a class="btn ghost" href="kontakt.html">Kontakt</a></div>
  </div></div>
</section>"""
HERO = {'A': HERO_A, 'B': HERO_B, 'C': HERO_C}[HOME_VARIANT]
# CMS (assets/data/cms.json): Startbilder der Startseite und Reihenfolge der Blöcke
CMS = json.load(open(os.path.join(OUT, 'assets/data/cms.json'), encoding='utf-8')) if os.path.exists(os.path.join(OUT, 'assets/data/cms.json')) else {}
_hero_ids = (CMS.get('startseite') or {}).get('hero')
if _hero_ids: HERO = re.sub(r'data-slides="[^"]*"', 'data-slides="%s"' % ','.join(_hero_ids), HERO, count=1)
def _hero_bild():
    pid = (_hero_ids or ['333-kff'])[0]
    try:
        _s = open(os.path.join(OUT, 'assets/js/data.js'), encoding='utf-8').read(); _d = json.loads(_s[_s.index('{'):_s.rindex('}') + 1])
        _p = next(x for x in _d['projects'] if x['id'] == pid)
    except Exception:
        _p = {'base': 'assets/img/p2/333-kff/'}
    v = '?v=' + _p['fv'] if _p.get('fv') else ''
    if _p.get('files'): return _p['files'][0] + '.jpg' + v, _p['files'][0] + '-s.webp' + v, None
    b = _p.get('base') or 'assets/img/projects/%s/' % pid
    return b + '01.webp' + v, b + '01-s.webp' + v, (b + '01-m.webp' + v if _p.get('mv') else None)
_hg, _hs, _hm = _hero_bild()
_pl = '<link rel="preload" as="image" href="%s" media="%s" fetchpriority="high">'
HERO_PRELOAD = (_pl % (_hm, '(max-aspect-ratio: 3/4)') + _pl % (_hs, '(max-width: 899px) and (min-aspect-ratio: 3/4)') + _pl % (_hg, '(min-width: 900px) and (min-aspect-ratio: 3/4)')) if _hm else (_pl % (_hg, '(min-width: 900px)') + _pl % (_hs, '(max-width: 899px)'))

# ---------------------------------------------------------------- AKTUELL (Daten)
_aj = {}; exec(open(os.path.join(OUT, 'content/aktuell.py')).read(), _aj); AKTUELL = _aj['AKTUELL']
_dat = json.loads(open(os.path.join(OUT, 'assets/js/data.js')).read().split('window.APB = ', 1)[1].rstrip().rstrip(';'))
_P = {p['id']: p for p in _dat['projects']}
MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
def _mon(d): y, m = d.split('-'); return f'{MONATE[int(m) - 1]} {y}'
def _news_img(n, big=False):
    if n.get('bild'):
        k = re.sub(r'\.(jpg|webp)$', '-s.webp', n['bild'])
        return k if not big and k != n['bild'] and os.path.exists(os.path.join(OUT, k)) else n['bild']
    p = _P.get(n.get('projekt'))
    if not p: return ''
    base = p.get('base') or f"assets/img/projects/{p['id']}/"
    return base + '01' + ('.webp' if big else '-s.webp') + ('?v=' + p['fv'] if p.get('fv') else '')
def news_card(n, big=False):
    p = _P.get(n.get('projekt'))
    href = n.get('link') or (p.get('url') or f"projekt.html?p={p['id']}" if p else '')
    im = _news_img(n, big)
    media = f'<div class="media"><img src="{im}" alt="" loading="lazy" width="800" height="533"></div>' if im else '<div class="media news-blank"><span>apb</span></div>'
    lt = n.get('linktext') or ('Zum Projekt' if p else '')
    return (f'<article class="news rv"><a href="{href}" class="news-a" data-cursor="Lesen">{media}<div class="news-t"><span class="news-meta"><b>{n.get("art", "")}</b> · {_mon(n["datum"])}</span>'
            f'<h3>{html.escape(n["titel"])}</h3><p>{html.escape(n["text"])}</p>' + (f'<span class="link">{lt}<span class="arr"></span></span>' if lt else '') + '</div></a></article>')

# ---------------------------------------------------------------- HOME
home = f'''
{HERO}

<section class="section">
  <div class="wrap">
    <span class="eyebrow rv">apb architekten ag · Uster · seit 1996</span>
    <p class="statement" style="margin-top:32px">Wir sind ein Dienstleistungs&shy;unternehmen für Architektur und Bau&shy;management – und verstehen unsere Tätigkeit als integralen, interdisziplinären Prozess auf der Suche nach der architektonisch anspruchsvollen und funktional sinnvollen Lösung.</p>
    <div class="stats">
      <div class="stat rv"><div class="num" data-count="1996">1996</div><p>gegründet von Peter Brader, seit 2011 im Besitz von Pia Kiebel und Thomas Schinkhof</p></div>
      <div class="stat rv" style="--d:.08s"><div class="num"><span data-count="100">100</span><small>+</small></div><p>realisierte Projekte aus dem öffentlichen und privaten Sektor</p></div>
      <div class="stat rv" style="--d:.16s"><div class="num"><span data-count="200">200</span><small>Mio. Fr.</small></div><p>geplante und beaufsichtigte Handwerkerleistungen</p></div>
      <div class="stat rv" style="--d:.24s"><div class="num"><span data-count="10">10</span><small>+</small></div><p>Schulhaus- und Kindergartenprojekte</p></div>
    </div>
  </div>
</section>


<section class="section dark" id="jubilaeum">
  <div class="wrap">
    <div class="jubi">
      <div class="jubi-num" aria-hidden="true">30</div>
      <div class="jubi-txt">
        <span class="eyebrow rv">1996 – 2026</span>
        <h2 class="h1" data-split style="margin-top:18px">30 Jahre<br>apb architekten</h2>
        <p class="rv">Von der Gründung in Uster bis zum ersten Kinderhospiz der Schweiz: drei Jahrzehnte Architektur im Zürcher Oberland und darüber hinaus.</p>
        <div class="rv" style="margin-top:28px"><a class="btn light" href="chronik.html">Zur Chronik<span class="arr"></span></a></div>
      </div>
    </div>
    <div class="bars" id="jubi-bars">
      <div class="bars-row"></div>
      <div class="bars-axis"><span>1996</span><span>2006</span><span>2016</span><span>2026</span></div>
      <div class="bars-legend"><span><i></i>Fertiggestellte Projekte pro Jahr</span><span><i class="r"></i>Meilenstein</span></div>
      <div class="bars-tip" aria-hidden="true"></div>
    </div>
  </div>
</section>
<section class="section tight" style="padding-top:0">
  <div class="wrap section-head">
    <div><span class="eyebrow rv">Projektauswahl</span><h2 class="h1" data-split style="margin-top:18px">Ausgewählte<br>Arbeiten</h2></div>
    <a class="link rv" href="projekte.html">Alle 39 Projekte<span class="arr"></span></a>
  </div>
  <div class="rail">
    <div class="rail-track" id="rail"></div>
    <div class="wrap rail-foot"><div class="rail-progress"><i></i></div><div class="rail-btns"><button type="button" class="round prev" aria-label="Zurück"><span class="arr"></span></button><button type="button" class="round next" aria-label="Weiter"><span class="arr"></span></button></div></div>
  </div>
</section>

<section class="section tight" style="padding-top:0">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow rv">Aktuell</span><h2 class="h1" data-split style="margin-top:18px">Neues aus<br>dem Atelier</h2></div><a class="link rv" href="aktuell.html">Alle Meldungen<span class="arr"></span></a></div>
    <div class="news-grid">{"".join(news_card(n) for n in AKTUELL[:3])}</div>
  </div>
</section>

<section class="section stone">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow rv">Themen</span><h2 class="h1" data-split style="margin-top:18px">Wohnen, lernen,<br>glauben, reisen.</h2></div>
    <p class="muted rv" style="max-width:24em">Vom Terrassenhaus bis zur S-Bahnstation: Unsere Projekte nach Nutzung – fahren Sie über ein Thema.</p></div>
    <div class="themes">
      <nav class="themes-list rv" aria-label="Projekte nach Thema"></nav>
      <figure class="themes-view" style="margin:0" aria-hidden="true"></figure>
    </div>
  </div>
</section>

<section class="section dark">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow rv">Leistungen</span><h2 class="h1" data-split style="margin-top:18px">Von der ersten Idee<br>bis zur Schlüsselübergabe.</h2></div></div>
    <div class="services">
      <div class="service rv"><span class="n">01</span><h3>Architektur</h3><p>Neubauten, Umbauten und Erweiterungen – für Wohnen, Bildung, Verwaltung, Pflege und die SBB.</p>
        <ul><li>Wohngebäude bis 50 Wohneinheiten</li><li>Schulen, Gemeinde- &amp; Kirchgemeindehäuser</li><li>Denkmalschutz-Objekte</li><li>MINERGIE und MINERGIE-P</li></ul>
        <a class="link" href="projekte.html">Projekte ansehen<span class="arr"></span></a></div>
      <div class="service rv" style="--d:.1s"><span class="n">02</span><h3>Planung</h3><p>Termin- und budgetgerechte Realisierung nach dem Leistungsmodell SIA 112 – nichts wird dem Zufall überlassen.</p>
        <ul><li>Strategische Planung &amp; Vorstudien</li><li>Projektierung &amp; Bewilligung</li><li>Ausschreibung &amp; Vergabe</li><li>Bauleitung &amp; Kostenkontrolle</li></ul>
        <a class="link" href="leistungen.html#planung">Zur Planung<span class="arr"></span></a></div>
      <div class="service rv" style="--d:.2s"><span class="n">03</span><h3>Beratung</h3><p>Fachkenntnis aus über 100 Projekten – für Bauherren, Investoren und Käufer von Stockwerkeigentum.</p>
        <ul><li>Bauherrenberatung</li><li>Käuferbetreuung</li><li>Liegenschaftsanalyse</li><li>Machbarkeitsstudien</li></ul>
        <a class="link" href="leistungen.html#beratung">Zur Beratung<span class="arr"></span></a></div>
    </div>
  </div>
</section>

<section class="section tight">
  <div class="wrap section-head"><div><span class="eyebrow rv">Im Kanton Zürich verwurzelt</span><h2 class="h1" data-split style="margin-top:18px">Projekte<br>auf der Karte</h2></div>
    <a class="link rv" href="projekte.html#ansicht=karte">Zur Kartenansicht<span class="arr"></span></a></div>
  <div class="wrap"><div class="map rv" id="home-map" aria-label="Karte der Projekte"><div class="map-legend"><span><i></i>Projekt</span><span><i class="o"></i>Atelier Uster</span></div></div></div>
</section>

<section class="section stone">
  <div class="wrap two-col" style="align-items:end">
    <div class="l"><div class="media rv-img" style="aspect-ratio:4/3"><img src="assets/img/atelier.webp" srcset="assets/img/atelier-s.webp 900w, assets/img/atelier.webp 1800w" sizes="(max-width: 860px) 66vw, 50vw" alt="Atelier im Turicum-Gebäude in Uster" loading="lazy"></div></div>
    <div class="r">
      <span class="eyebrow rv">Karriere</span>
      <h2 class="h2" data-split style="margin-top:18px">Ambition.<br>Profession.<br>Begeisterung.</h2>
      <p class="rv" style="margin-top:24px;max-width:30em;color:var(--ink-2)">Wir suchen kontinuierlich Menschen, die sich genauso wie wir für Architektur und Baumanagement begeistern – in einem loftartigen Studio nahe dem Naturschutzgebiet Greifensee.</p>
      <div class="rv" style="margin-top:32px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="karriere.html">Stellen &amp; Lehrstelle<span class="arr"></span></a><a class="btn ghost" href="buero.html#team">Das Team</a></div>
    </div>
  </div>
</section>
''' + cta('Wir freuen uns<br>auf Ihr Projekt.')

page('index.html', '', 'apb architekten ag – Architektur, Planung und Beratung in Uster', 'apb architekten ag in Uster: Architektur, Planung, Bauleitung und Beratung für private und öffentliche Bauherren im Kanton Zürich – seit 1996.', home, 'home', dark=True, leaflet=True, intro=True)
# Startseiten-Blöcke aus dem CMS: Reihenfolge ändern / ausblenden (Startbild und Kontakt bleiben fest)
BLOECKE = [('hero', 'class="hero"'), ('intro', 'seit 1996</span>'), ('jubilaeum', 'id="jubilaeum"'), ('auswahl', 'id="rail"'), ('aktuell', '>Aktuell</span>'),
           ('themen', '>Themen</span>'), ('leistungen', '>Leistungen</span>'), ('karte', 'Im Kanton Zürich verwurzelt'), ('karriere', '>Karriere</span>'), ('kontakt', 'class="wrap cta"')]
_bs = (CMS.get('seiten') or {}).get('index.html') or {}
if _bs.get('reihenfolge') or _bs.get('aus'):
    _f = os.path.join(OUT, 'index.html'); _doc = open(_f, encoding='utf-8').read()
    _m = re.search(r'(<main id="main">)(.*)(</main>)', _doc, re.S)
    _teile = [t for t in re.split(r'(?=<section)', _m.group(2)) if t.strip()]
    _kenn = {}
    for t in _teile:
        k = next((k for k, mk in BLOECKE if mk in t and k not in _kenn), None)
        if k: _kenn[k] = t
    if len(_kenn) == len(_teile):     # nur umbauen, wenn jeder Block eindeutig erkannt wurde
        _mitte = [k for k in (_bs.get('reihenfolge') or []) if k in _kenn and k not in ('hero', 'kontakt')]
        _mitte += [k for k, _ in BLOECKE if k in _kenn and k not in _mitte and k not in ('hero', 'kontakt')]
        _mitte = [k for k in _mitte if k not in (_bs.get('aus') or [])]
        _neu = '\n'.join(_kenn[k] for k in ['hero'] + _mitte + ['kontakt'] if k in _kenn)
        open(_f, 'w', encoding='utf-8').write(_doc[:_m.start(2)] + '\n' + _neu + '\n' + _doc[_m.end(2):])
    else: print('WARNUNG: Startseiten-Blöcke nicht eindeutig erkannt – Reihenfolge aus dem CMS nicht angewendet')

# ---------------------------------------------------------------- PROJEKTE
icons = {
 'raster': '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="1" width="6" height="6"/><rect x="9" y="1" width="6" height="6"/><rect x="1" y="9" width="6" height="6"/><rect x="9" y="9" width="6" height="6"/></svg>',
 'liste': '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="14" height="1.6"/><rect x="1" y="7.2" width="14" height="1.6"/><rect x="1" y="12.4" width="14" height="1.6"/></svg>',
 'karte': '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15z"/><circle cx="8" cy="6.5" r="1.8"/></svg>',
 'zeitachse': '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="12" width="14" height="1.6"/><rect x="2" y="7" width="3" height="4"/><rect x="6.5" y="3" width="3" height="8"/><rect x="11" y="5" width="3" height="6"/></svg>'}
vbtns = ''.join(f'<button type="button" data-view="{k}" aria-pressed="false" aria-label="{k.capitalize()}">{v}<span>{k.capitalize()}</span></button>' for k, v in icons.items())
proj = f'''
<section class="page-hero" style="padding-bottom:clamp(40px,5vw,72px)">
  <div class="wrap">
    <span class="eyebrow">Architektur</span>
    <h1 class="display" data-split>Projekte</h1>
    <div class="page-hero-grid">
      <p class="lead rv">Mehr als 100 realisierte Bauten seit 1996 – vom denkmalgeschützten Bahnhof bis zum ersten Kinderhospiz der Schweiz. Filtern Sie nach Thema, suchen Sie nach Ort oder Bauherr, oder entdecken Sie unsere Arbeiten auf Karte und Zeitachse.</p>
      <div class="aside rv"><a class="link" href="projekt.html?p=wettbewerbe">Wettbewerbe &amp; Auswahlverfahren<span class="arr"></span></a></div>
    </div>
  </div>
</section>
<div class="toolbar">
  <div class="wrap">
    <div class="chips" id="chips" role="group" aria-label="Nach Thema filtern"></div>
    <div class="tools-right">
      <label class="search"><span class="sr-only">Projekte durchsuchen</span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="7" cy="7" r="5"/><path d="M11 11l4 4"/></svg><input id="q" type="search" placeholder="Ort, Bauherr, Stichwort …" autocomplete="off"></label>
      <button type="button" class="filter-btn" id="filter-btn" aria-expanded="false" aria-controls="filter-panel"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 4h12M4.5 8h7M7 12h2"/></svg>Filter<b id="filter-n" hidden></b></button>
      <div class="views" role="group" aria-label="Ansicht">{vbtns}</div>
    </div>
  </div>
  <div class="filter-panel" id="filter-panel" hidden>
    <div class="wrap">
      <div class="fgroup"><span class="flabel">Merkmale</span><div class="chips" id="ftags" role="group" aria-label="Nach Merkmal filtern"></div></div>
      <div class="fgroup"><span class="flabel">Baukosten (BKP 1–9)</span><div class="chips" id="fcost" role="group" aria-label="Nach Baukosten filtern"></div></div>
      <button type="button" class="link freset" id="freset">Alle Filter zurücksetzen</button>
    </div>
  </div>
</div>
<div class="wrap">
  <div class="result-line"><span id="count" aria-live="polite"></span><span class="small">Klicken für Details</span></div>
  <h2 class="sr-only">Projektübersicht</h2>
  <div id="v-raster"><div class="pgrid" id="pgrid"></div></div>
  <div id="v-liste" hidden>
    <table class="plist" id="plist">
      <thead><tr><th class="nr"><button type="button" data-sort="nr">Nr.</button></th><th><button type="button" data-sort="name">Projekt</button></th><th><button type="button" data-sort="ort">Ort</button></th><th class="cat">Thema</th><th class="st"><button type="button" data-sort="status">Status</button></th><th class="yr"><button type="button" data-sort="year">Jahr</button></th></tr></thead>
      <tbody></tbody>
    </table>
  </div>
  <div id="v-karte" hidden><div class="map-split"><div class="map" id="pmap" aria-label="Projektkarte"><div class="map-legend" id="pmap-legend"></div></div><ol class="map-list" id="maplist" aria-label="Projekte auf der Karte"></ol></div></div>
  <div id="v-zeitachse" hidden>
    <div class="tl-wrap" style="margin:0 calc(-1 * var(--pad))"><div class="timeline" id="timeline"><div class="tl-inner"></div></div></div>
    <div class="tl-open" id="tl-open" hidden><h3 class="h3">Ohne Fertigstellungsjahr</h3><div class="pgrid even"></div></div>
  </div>
  <p class="empty">Keine Projekte gefunden. <button type="button" class="link" onclick="document.getElementById('q').value='';document.getElementById('q').dispatchEvent(new Event('input'));document.querySelector('.chip').click()">Filter zurücksetzen</button></p>
  <div style="height:clamp(80px,10vw,160px)"></div>
</div>
<div class="hover-preview" aria-hidden="true"><img alt=""></div>
'''
page('projekte.html', 'projekte.html', 'Projekte – apb architekten ag', 'Projekte von apb architekten ag: Wohnbauten, Schulen, Gemeindehäuser, Kirchgemeindehäuser, Pflegezentren und SBB-Bahnhöfe im Kanton Zürich.', proj, 'projekte', leaflet=True)

# ---------------------------------------------------------------- PROJEKT
page('projekt.html', 'projekte.html', 'Projekt – apb architekten ag', 'Projekt von apb architekten ag, Uster.',
     '<div id="project"><noscript><div class="wrap page-hero"><p>Bitte aktivieren Sie JavaScript, um die Projektdetails zu sehen.</p></div></noscript></div>',
     'projekt', dark=True, leaflet=True)

# ---------------------------------------------------------------- LEISTUNGEN
leist = f'''
<section class="page-hero">
  <div class="wrap">
    <span class="eyebrow">Leistungen</span>
    <h1 class="display" data-split>Planen.<br>Bauen. Beraten.</h1>
    <div class="page-hero-grid">
      <p class="lead rv">Ob Neubau oder Umbau, ob Modernisierung oder Sanierung: Entscheidend für die termin- und budgetgerechte Realisierung eines architektonischen Vorhabens ist dessen sorgfältige Planung. Aus diesem Grund überlassen wir von apb architekten nichts dem Zufall.</p>
      <div class="aside rv anchor-nav"><a class="chip" href="#finder">Leistungsfinder</a><a class="chip" href="#planung">Planung</a><a class="chip" href="#sia-112">SIA 112</a><a class="chip" href="#beratung">Bauherrenberatung</a><a class="chip" href="#kaeufer">Käuferbetreuung</a><a class="chip" href="#liegenschaft">Liegenschaftsanalyse</a></div>
    </div>
  </div>
</section>

<section class="section tight" id="finder" style="padding-top:0">
  <div class="wrap"><div class="finder rv">
    <div class="finder-l"><span class="eyebrow">Leistungsfinder</span><h2 class="h2" data-split style="margin-top:16px">Welche Leistung<br>brauchen Sie?</h2>
      <p class="muted" style="margin-top:16px;max-width:24em">Zwei, drei Klicks zur passenden Leistung – mit Referenzprojekt und vorausgefüllter Anfrage.</p><div class="finder-progress"></div></div>
    <div class="finder-r" id="finder-app" aria-live="polite"></div>
  </div></div>
</section>

<section class="section stone" id="planung">
  <div class="wrap two-col">
    <div class="l"><span class="eyebrow rv">Planung</span><h2 class="h1" data-split style="margin-top:18px">Alles.<br>Perfekt.<br>Bedacht.</h2></div>
    <div class="r prose rv">
      <h3 class="h3" style="margin-bottom:16px">Firmenphilosophie</h3>
      <p class="lead">Wir sind ein Dienstleistungsunternehmen im Bereich der Architektur und des Baumanagements und verstehen unsere Tätigkeit als integralen und interdisziplinären Prozess aller Beteiligten auf der Suche nach einer architektonisch anspruchsvollen und funktional sinnvollen Lösung.</p>
      <p style="margin-top:20px">Unser Auftrag ist es, Sie zu begeistern, indem wir aus der Vielfalt der Möglichkeiten zur bestmöglichen Lösung finden.</p>
    </div>
  </div>
  <div class="wrap" style="margin-top:clamp(64px,8vw,120px)">
    <h3 class="eyebrow rv" style="margin-bottom:24px">Was uns auszeichnet</h3>
    <div class="values">
      <div class="value rv"><span class="n">01</span><p>Vorausschauendes und ganzheitliches Denken</p></div>
      <div class="value rv" style="--d:.08s"><span class="n">02</span><p>Konstruktives und kritisches Hinterfragen</p></div>
      <div class="value rv" style="--d:.16s"><span class="n">03</span><p>Engagiertes und verantwortungsbewusstes Handeln</p></div>
      <div class="value rv" style="--d:.24s"><span class="n">04</span><p>Präzision, Flexibilität und Professionalität während des gesamten Projektbearbeitungszeitraumes</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="two-col">
      <div class="l"><span class="eyebrow rv">Highlights</span><h2 class="h2" data-split style="margin-top:18px">Über 100 Projekte.<br>Rund 200 Mio. Fr.</h2>
        <p class="rv" style="margin-top:24px;color:var(--ink-2);max-width:28em">Seit der Gründung im Jahr 1996 hat das Team von apb architekten mehr als 100 Projekte aus dem öffentlichen und privaten Sektor realisiert. Dabei wurden Handwerkerleistungen von ca. 200 Millionen Franken geplant und beaufsichtigt.</p></div>
      <div class="r rv">
        <div data-tabs>
          <div class="tabs" role="tablist" aria-label="Bauherren">
            <button type="button" role="tab" id="t-pr" aria-controls="p-pr">Private Bauherren &amp; Investoren</button>
            <button type="button" role="tab" id="t-oe" aria-controls="p-oe">Öffentliche Bauherren</button>
          </div>
          <div class="tab-panel" id="p-pr" role="tabpanel" aria-labelledby="t-pr">{ticks(["Bau von hochwertigen Einfamilienhäusern und Stadtvillen","Realisierung von Mehrfamilienhäusern mit bis zu 50 Wohneinheiten","Planung, Bauleitung, Käuferbetreuung aus einer Hand","Kenntnis regionaler Gegebenheiten und Bauhandwerksfirmen"])}</div>
          <div class="tab-panel" id="p-oe" role="tabpanel" aria-labelledby="t-oe">{ticks(["Versiert in der Planung und Bau von öffentlichen Projekten von 5 bis 20 Mio. Fr.","Erfahrung aus zahlreichen Gemeinde- oder Kirchgemeindehausprojekten","Erfahrung aus mehr als 10 Schulhaus- und Kindergartenprojekten","Hervorragende Referenzauskünfte zur Einhaltung von Kosten- und Terminvorgaben"])}</div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section dark" id="sia-112">
  <div class="wrap">
    <div class="two-col">
      <div class="l"><span class="eyebrow rv">Leistungsmodell</span><h2 class="h1" data-split style="margin-top:18px">SIA-Norm<br>112</h2></div>
      <div class="r prose rv"><p style="color:rgba(255,255,255,.75)">Getreu unserem Leitbild «Präzision. Flexibilität. Professionalität.» planen und handeln wir im ökonomisch und ökologisch nachhaltigen Sinne, um die Wünsche unserer Bauherren zielgerichtet, fachkompetent sowie termin- und kostengerecht umzusetzen. Als eingetragenes Firmenmitglied im Schweizerischen Ingenieur- und Architektenverein (SIA) arbeiten wir dabei nach dem Leistungsmodell SIA-Norm 112.</p></div>
    </div>
    <div class="sia" id="sia">
      <div class="sia-groups" aria-hidden="true"><span>1–2 Strategie &amp; Vorstudien</span><span>3 Projektierung</span><span>4 Ausschreibung</span><span>5 Realisierung</span></div>
      <div class="sia-bar" role="tablist" aria-label="SIA-Phasen"></div>
      <div class="sia-detail" aria-live="polite"></div>
      <div class="sia-ctrl"><button type="button" class="round sia-prev" style="box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3)" aria-label="Vorherige Phase"><span class="arr" style="transform:scaleX(-1)"></span></button><button type="button" class="round sia-next" style="box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3)" aria-label="Nächste Phase"><span class="arr"></span></button></div>
    </div>
  </div>
</section>

<section class="section" id="beratung">
  <div class="wrap two-col">
    <div class="l"><span class="eyebrow rv">Beratung</span><h2 class="h1" data-split style="margin-top:18px">Allumfassend.<br>Professionell.<br>Beraten.</h2></div>
    <div class="r prose rv"><p class="lead">Mit mehr als 100 erfolgreich realisierten Projekten aus dem öffentlichen und privaten Sektor verfügen wir über die erforderliche Fachkenntnis bei der Durchführung von Projekten sowie Erfahrung bei der Bewertung von Liegenschaften. Und davon profitieren sowohl Bauherren als auch potenzielle Käufer.</p></div>
  </div>
  <div class="wrap" style="margin-top:clamp(56px,7vw,110px)">
    <div class="acc" data-single>
      <div class="acc-item open" id="bauherren">
        <button type="button" class="acc-btn" aria-expanded="true"><span class="t">Bauherrenberatung<small>Massgeschneiderte Leistungen für öffentliche und private Auftraggeber</small></span><span class="pm" aria-hidden="true"></span></button>
        <div class="acc-panel"><div><div class="acc-inner">
          <div class="a"><p style="color:var(--ink-2);margin-bottom:28px;max-width:34em">Die Interessen und Anforderungen öffentlicher Auftraggeber unterscheiden sich von denen der privaten Bauherren und Investoren. apb architekten bietet beiden Gruppen massgeschneiderte Leistungen.</p>
            <div data-tabs><div class="tabs" role="tablist" aria-label="Bauherrenberatung"><button type="button" role="tab" id="tb-oe" aria-controls="pb-oe">Öffentliche Bauherren</button><button type="button" role="tab" id="tb-pr" aria-controls="pb-pr">Private Bauherren</button></div>
              <div class="tab-panel" id="pb-oe" role="tabpanel" aria-labelledby="tb-oe">{ticks(["Erstellung von Studienaufträgen und Kostenschätzungen für öffentliche Bauvorhaben","Beratung betreffend der baugesetzlichen Vorgaben","Erarbeiten von Projektablaufplänen","Erstellung von Projektierungs- und Baukreditgenehmigungs-Dossiers","Erstellen von Ausschreibungsunterlagen für allfällige weitere Planerwahlverfahren","Bewertung und Auswahl der Bewerber"])}</div>
              <div class="tab-panel" id="pb-pr" role="tabpanel" aria-labelledby="tb-pr">{ticks(["Hilfe bei der Suche geeigneter Grundstücke","Machbarkeitsstudien für Neubauten und Umbauten bestehender Liegenschaften","Analysen zum Gebäudezustand und Beratung zu energetischen Förderungen","Beratung betreffend der baugesetzlichen Vorgaben","Kostenschätzungen"])}</div></div></div>
          <div class="b"><div class="media" style="aspect-ratio:4/5"><img src="assets/img/projects/306-gzm/01-s.webp" alt="Gemeindehaus Maur" loading="lazy"></div><p class="small muted" style="margin-top:10px">Gemeindehaus Maur – Planerwahl, 1. Rang</p></div>
        </div></div></div>
      </div>
      <div class="acc-item" id="kaeufer">
        <button type="button" class="acc-btn" aria-expanded="false"><span class="t">Käuferbetreuung<small>Schritt für Schritt begleitet – im Stockwerkeigentum</small></span><span class="pm" aria-hidden="true"></span></button>
        <div class="acc-panel"><div><div class="acc-inner">
          <div class="a"><p style="color:var(--ink-2);margin-bottom:28px;max-width:34em">Bauträger, die Projekte mit Stockwerkeigentum verkaufen möchten, delegieren in der Regel die Käuferbetreuung an den Architekten des Gebäudes. apb architekten bietet an, die potentiellen Käufer Schritt für Schritt für Sie zu begleiten.</p>
            <h3 class="eyebrow plain" style="margin-bottom:14px">Interessenten- &amp; Käufer-Betreuung</h3>
            <ol class="process" style="border-color:var(--ink)">{''.join(f'<li style="border-color:var(--line)">{x}</li>' for x in ["Besprechung von Käuferwünschen","Überprüfung der Machbarkeit","Beratung bei der Farb- und Materialwahl","Begleitung von Ausstellungsbesuchen","Ermittlung der Mehr- und/oder Minderkosten","Koordination mit Behörden, Fachplanern, Unternehmern und weiteren am Bau Beteiligten","Kontrolle der Bauausführung","Begleitung der Bauabnahme"])}</ol></div>
          <div class="b"><div class="media" style="aspect-ratio:4/5"><img src="assets/img/projects/292-mlw/01-s.webp" alt="MFH Lediweg, Uster" loading="lazy"></div><p class="small muted" style="margin-top:10px">MFH Lediweg, Uster – 7 Eigentumswohnungen</p></div>
        </div></div></div>
      </div>
      <div class="acc-item" id="liegenschaft">
        <button type="button" class="acc-btn" aria-expanded="false"><span class="t">Liegenschaftsanalyse<small>Die Grundlage für langfristige Planungen und aktuelle Bauvorhaben</small></span><span class="pm" aria-hidden="true"></span></button>
        <div class="acc-panel"><div><div class="acc-inner">
          <div class="a"><p style="color:var(--ink-2);margin-bottom:28px;max-width:34em">Die Bestandsanalyse einer Liegenschaft bildet die Grundlage für langfristige Planungen und aktuelle Bauvorhaben. apb architekten bietet Ihnen an, alle erforderlichen Schritte rund um die Analyse Ihrer Liegenschaft für Sie durchzuführen.</p>
            <div data-tabs><div class="tabs" role="tablist" aria-label="Liegenschaftsanalyse"><button type="button" role="tab" id="tl-g" aria-controls="pl-g">Grundlagen</button><button type="button" role="tab" id="tl-z" aria-controls="pl-z">Zustandsanalyse</button></div>
              <div class="tab-panel" id="pl-g" role="tabpanel" aria-labelledby="tl-g">{ticks(["Bestandspläne (Grundrisse, Schnitte, Fassaden)","Grundbuchauszug","Letzte Schätzung der kantonalen Gebäudeversicherung"])}</div>
              <div class="tab-panel" id="pl-z" role="tabpanel" aria-labelledby="tl-z">{ticks(["Begehung vor Ort","Massaufnahmen vor Ort (sofern keine Bestandspläne vorhanden sind)","Übertragen und Darstellen von Plänen in CAD-System","Dokumentation und Einschätzung des Gebäudezustandes anhand von Einzelbauteilen","Einschätzung der kurz-, mittel- und langfristigen Massnahmen inkl. Abschätzen der nötigen Budgets","Massnahmenbericht","Koordination weitergehender Zustandsanalysen (Erdbebensicherheit, Schadstoffe, Bauphysik etc.)"])}</div></div></div>
          <div class="b"><div class="media" style="aspect-ratio:4/5"><img src="assets/img/projects/309-mpg/01-s.webp" alt="MFH Pfisterhölzli, Greifensee" loading="lazy"></div><p class="small muted" style="margin-top:10px">MFH Pfisterhölzli, Greifensee – Fassadensanierung mit Photovoltaik</p></div>
        </div></div></div>
      </div>
    </div>
  </div>
</section>
''' + cta('Beratungstermin<br>vereinbaren.', 'Termin anfragen', stone=True)
page('leistungen.html', 'leistungen.html', 'Leistungen: Planung & Beratung – apb architekten ag', 'Planung nach SIA 112, Bauleitung, Bauherrenberatung, Käuferbetreuung und Liegenschaftsanalyse – apb architekten ag, Uster.', leist, 'leistungen')

# ---------------------------------------------------------------- BÜRO
team = [('pia-kiebel','Pia Kiebel','Dipl. Architektin TH SIA REG. A','Inhaberin – Planung, Bauleitung'),
('thomas-schinkhof','Thomas Schinkhof','Dipl. Architekt TH SIA REG. A','Inhaber – Planung, Bauleitung'),
('andrea-abegg','Andrea Abegg','Dipl. Architektin FH','Planung'),
('maike-brasse','Maike Brasse','Dipl. Architektin TH','Planung, Bauleitung'),
('daniel-dammann','Daniel Dammann','Hochbauzeichner','Planung, Bauleitung'),
('laura-keller','Laura Keller','Lernende Zeichnerin Architektur','Planung'),
('dominik-mettler','Dominik Mettler','Bachelor of Arts in Architektur','Planung'),
('claudia-wintsch','Claudia Wintsch','Dipl. Architektin FH','Planung')]
tm = ''.join(f'<article class="member rv" style="--d:{(i%4)*.06:.2f}s"><div class="media"><img src="assets/img/team/{s}.jpg" alt="Portrait {n}" loading="lazy" width="640" height="640"></div><h3>{n}</h3><p>{a}<br>{b}</p></article>' for i,(s,n,a,b) in enumerate(team))
tm += '<a class="member join rv" href="karriere.html" data-cursor="Bewerben"><div class="media"><span>Hier könnte<br>Ihr Name<br>stehen …</span></div><h3>Sie?</h3><p>Initiativbewerbungen sind jederzeit willkommen</p></a>'
buero = f'''
<section class="page-hero">
  <div class="wrap">
    <span class="eyebrow">Büro</span>
    <h1 class="display" data-split>Architekten.<br>Planer.<br>Bauleiter.</h1>
    <div class="page-hero-grid">
      <p class="lead rv">Bei apb architekten arbeitet ein jahrelang eingespieltes Team aus Architekten, Bauleitern und Zeichnern. Auf Basis unserer komplementären Kompetenzen und gemeinsam mit unseren Auftraggebern realisieren wir innovative Architekturlösungen, die durch Qualität, Funktionalität, Wirtschaftlichkeit und Nachhaltigkeit überzeugen.</p>
      <div class="aside rv anchor-nav"><a class="chip" href="#profil">Firmenprofil</a><a class="chip" href="#atelier">Atelier</a><a class="chip" href="#team">Team</a></div>
    </div>
  </div>
</section>

<section class="section stone" id="profil">
  <div class="wrap">
    <div class="section-head"><h2 class="h1" data-split>Firmenprofil</h2></div>
    <div class="history">
      <div class="rv"><div class="y">1996</div><p>apb architekten ag wird von Peter Brader gegründet.</p></div>
      <div class="rv" style="--d:.1s"><div class="y">2011</div><p>Durch Management-Buy-out vollständig an Pia Kiebel und Thomas Schinkhof übertragen.</p></div>
      <div class="rv" style="--d:.2s"><div class="y">Heute</div><p>Unser Büro gehört zu den ersten Adressen, wenn moderne Architektur und zuverlässiges Baumanagement gefragt sind.</p></div>
    </div>
    <div class="facts-grid" style="margin-top:clamp(64px,8vw,120px)">
      <div class="rv"><h3>Haupttätigkeitsbereiche</h3><ul><li>Architektur</li><li>Bauleitung / Baumanagement</li></ul></div>
      <div class="rv" style="--d:.06s"><h3>Kernkompetenzen</h3><ul><li>Beratung, Projektierung und Realisierung von Neubauten und Erweiterungen</li><li>Denkmalschutz-Objekte</li><li>MINERGIE- und MINERGIE-P-Gebäude</li><li>Gesamtleitung von Generalplanerteams</li></ul></div>
      <div class="rv" style="--d:.12s"><h3>Bauten</h3><ul><li><a href="projekte.html#thema=wohnen">Wohngebäude</a></li><li><a href="projekte.html#thema=lernen">Öffentliche Gebäude</a> (Schulen, Gemeindehäuser, Pflege- und Alterszentren)</li><li><a href="projekte.html#thema=reisen">Bauten der SBB</a> (Regionalbahnhöfe und Convenience-Shops)</li></ul></div>
      <div class="rv" style="--d:.18s"><h3>Mitgliedschaften</h3><ul>
        <li><a href="https://www.sia.ch/de/directory/member/73b232f9d3a4f1989a96beb27e08a3bd" target="_blank" rel="noopener">SIA – Schweizerischer Ingenieur- und Architektenverein ↗</a></li>
        <li>REG A – Register der Fachleute im Bereich Architektur</li>
        <li><a href="https://www.minergie.ch/de/partner/fachpartner-und-memberliste-details/?id=107354" target="_blank" rel="noopener">MINERGIE® – Fachpartner ↗</a></li>
        <li>Forum Energie Zürich</li><li>AFZO – Architekturforum Zürcher Oberland</li><li>AFZH – Architekturforum Zürich</li></ul></div>
    </div>
  </div>
</section>

<section class="section" id="atelier">
  <div class="wrap atelier">
    <div class="media rv-img"><img src="assets/img/atelier.webp" srcset="assets/img/atelier-s.webp 900w, assets/img/atelier.webp 1800w" sizes="(max-width: 860px) 66vw, 50vw" alt="Atelier von apb architekten im Turicum-Gebäude, Uster" loading="lazy"></div>
    <div class="txt">
      <span class="eyebrow rv">Atelier</span>
      <h2 class="h2" data-split style="margin-top:18px">Turicum-Gebäude,<br>Uster</h2>
      <p class="rv" style="margin-top:20px;color:var(--ink-2)">Unser Atelier befindet sich im historischen «Turicum-Gebäude» an der Seestrasse 110a in Uster, wo wir sorgfältig und speditiv grosse Projekte für private und öffentliche Bauträger in die Tat umsetzen.</p>
      <div class="rv"><h3 class="eyebrow plain" style="margin-top:32px">Facts &amp; Figures</h3>{ticks(["Moderne Arbeitsplatz-Ausstattung auf Mac-Hardware-Basis","ArchiCAD mit BIM-Server-Technologie","Grossformat-Plotter und Scanner","3D-Drucker für Architekturmodellbau"])}</div>
    </div>
  </div>
</section>

<section class="section stone" id="team">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow rv">Team</span><h2 class="h1" data-split style="margin-top:18px">Die Menschen<br>hinter apb.</h2></div>
      <p class="muted rv" style="max-width:26em">Unser Team setzt sich aus Spezialisten (und solchen, die es werden möchten) zusammen, die professionell, integral und interdisziplinär sämtliche Schritte von der Konzeption bis ins zu realisierende Detail umsetzen.</p></div>
    <div class="team">{tm}</div>
  </div>
</section>
''' + cta('Lernen Sie<br>uns kennen.', 'Besuch vereinbaren')
page('buero.html', 'buero.html', 'Büro & Team – apb architekten ag', 'Firmenprofil, Atelier im Turicum-Gebäude Uster und Team von apb architekten ag – Architekten, Planer und Bauleiter seit 1996.', buero, 'buero')


# ---------------------------------------------------------------- CHRONIK
chronik = '''
<section class="c-hero">
  <div class="wrap">
    <span class="eyebrow">Jubiläum · 1996 – 2026</span>
    <div class="big30" aria-hidden="true">30</div>
    <div class="c-hero-grid">
      <h1 class="h1" data-split>Jahre<br>apb architekten</h1>
      <p class="lead rv">Seit 1996 planen und bauen wir in Uster und im Kanton Zürich: Wohnhäuser, Schulen, Gemeinde- und Kirchgemeindehäuser, Bahnhöfe und Pflegeeinrichtungen. Scrollen Sie durch drei Jahrzehnte.</p>
    </div>
  </div>
  <p class="cap"></p>
</section>
<div class="wrap">
  <div class="chron">
    <aside class="chron-side" aria-label="Zeitleiste 1996–2026">
      <div>
        <div class="chron-year"></div>
        <div class="chron-meta"><span><b id="c-age">0</b>Jahre apb</span><span><b id="c-projects">0</b>Projekte in dieser Chronik</span></div>
      </div>
      <div><div class="scrub"></div><div class="scrub-axis"><span>1996</span><span>2006</span><span>2016</span><span>2026</span></div></div>
    </aside>
    <div class="chron-main">
      <div class="mob-year" aria-hidden="true"><b>1996</b><span class="track"><i></i></span><span class="small muted">2026</span></div>
      <div id="chron-main"></div>
      <div class="chron-end">
        <span class="eyebrow">Ausblick</span>
        <h2 class="display" data-split style="margin-top:24px">Und die nächsten<br>30 Jahre?</h2>
        <p class="lead rv" style="margin-top:28px;max-width:28em">Im August 2028 beginnt die nächste Lehrstelle als Zeichner/-in Fachrichtung Architektur – und wir freuen uns auf die Projekte, die noch kommen.</p>
        <div class="rv" style="margin-top:32px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="kontakt.html">Projekt besprechen<span class="arr"></span></a><a class="btn ghost" href="projekte.html">Alle Projekte</a></div>
      </div>
    </div>
  </div>
</div>
'''
page('chronik.html', 'chronik.html', '30 Jahre apb architekten – Chronik 1996–2026', 'Chronik der apb architekten ag von der Gründung 1996 bis zum 30-Jahr-Jubiläum 2026: Meilensteine und realisierte Projekte.', chronik, 'chronik')

# ---------------------------------------------------------------- AKTUELL (Seite)
_jahre = sorted({n['datum'][:4] for n in AKTUELL}, reverse=True)
aktuell = f"""
<section class="page-hero">
  <div class="wrap">
    <span class="eyebrow">Aktuell</span>
    <h1 class="display" data-split>Neues aus<br>dem Atelier.</h1>
    <div class="page-hero-grid"><p class="lead rv">Fertigstellungen, Projekte und Neuigkeiten aus dem Büro – von der Lehrstelle bis zum Jubiläum.</p></div>
  </div>
</section>
<section class="section tight" style="padding-top:0">
  <div class="wrap">
""" + ''.join(f'<div class="news-year"><h2 class="news-y rv">{y}</h2><div class="news-grid">' + ''.join(news_card(n) for n in AKTUELL if n['datum'].startswith(y)) + '</div></div>' for y in _jahre) + """
  </div>
</section>
"""
page('aktuell.html', 'aktuell.html', 'Aktuell – apb architekten ag', 'Neuigkeiten der apb architekten ag: Fertigstellungen, Projekte, Lehrstelle und 30 Jahre Jubiläum.', aktuell, 'aktuell')

# ---------------------------------------------------------------- KARRIERE
def para(lines):
    t = ' '.join(lines); t = re.sub(r'\s+', ' ', t)
    t = re.sub(r'\s*Idealalter \d+-\d+ Jahre,\s*', ' ', t)   # Altersangaben bewusst entfernt
    return t
def job_parts(slug):
    L = jobs[slug]
    title = L[0].replace(' /// ', ' / ')
    pensum = re.sub(r'(?i)arbeitspensum\s*', '', L[1]).strip()
    rest = L[2:]
    sub = None
    if not rest[0].lower().startswith('mit '):
        sub = rest[0]; rest = rest[1:]
    txt = ' '.join(rest)
    txt = re.sub(r'\s+', ' ', txt).replace('- und', '-und').replace('kosten-und', 'kosten- und')
    txt = re.sub(r'\s*Idealalter \d+-\d+ Jahre,\s*', ' ', txt)   # Altersangaben bewusst entfernt
    ref = re.search(r'(HP-[A-Z]+-\d+)', txt).group(1)
    s = re.split(r'(?=Wir sind keine Planfabrik)|(?=Wir bieten Ihnen)|(?=Fühlen Sie sich angesprochen\?)|(?=Gerne erwarten wir)', txt)
    s = [x.strip() for x in s if x.strip()]
    return title, pensum, sub, s, ref
order = [('projektleiter-in','Projektleiter/-in'),('junior-projektleiter-in','Junior Projektleiter/-in'),('architekt-in','Architekt/-in'),('bauleiter-in','Bauleiter/-in'),('techniker-in','Techniker/-in'),('zeichner-in','Zeichner/-in'),('administration','Administration')]
jitems = ''
for slug, label in order:
    title, pensum, sub, s, ref = job_parts(slug)
    first = s[0]
    profile = (sub + ' ' if sub else '') + first
    body = ''.join(f'<p>{x}</p>' for x in s[1:])
    mail = f'mailto:info@apb-architekten.ch?subject={html.escape("Bewerbung " + label + " – Ref. " + ref)}'
    jitems += f'''<div class="acc-item" id="{slug}">
  <button type="button" class="acc-btn" aria-expanded="false"><span class="t">{label}<span class="badge">Initiativbewerbung</span></span><span class="pm" aria-hidden="true"></span></button>
  <div class="acc-panel"><div><div class="acc-inner">
    <div class="a prose"><p class="notice">Leider sind wir zur Zeit nicht aktiv auf der Suche nach einer Besetzung für diese Stellenposition. Auf Ihre interessante Initiativ-Bewerbung melden wir uns jedoch gerne, sobald wir wieder diese Stelle zu besetzen haben.</p>
      <h3 class="h3" style="margin:8px 0 14px">{title}</h3><p>{html.escape(profile[0].upper() + profile[1:]) if not profile.lower().startswith('mit ') else 'Wir suchen eine Persönlichkeit ' + html.escape(profile)}</p>{body}</div>
    <div class="b"><dl class="job-meta"><div><dt>Pensum</dt><dd>{pensum}</dd></div><div><dt>Referenz</dt><dd>{ref}</dd></div><div><dt>Kontakt</dt><dd>Pia Kiebel</dd></div><div><dt>Bewerbung</dt><dd>Post oder PDF per Mail</dd></div></dl>
      <a class="btn" href="{mail}">Jetzt bewerben<span class="arr"></span></a></div>
  </div></div></div>
</div>
'''
lehre = jobs['lehrlinge']
karr = f'''
<section class="page-hero">
  <div class="wrap">
    <span class="eyebrow">Karriere</span>
    <h1 class="display" data-split>Ambition.<br>Profession.<br>Begeisterung.</h1>
    <div class="page-hero-grid">
      <p class="lead rv">Wir suchen kontinuierlich neue Mitarbeitende, die sich genauso wie wir für Architektur und Baumanagement begeistern. Wenn auch Sie zu unserem Team dazugehören möchten, dann bewerben Sie sich auf eines der unten aufgeführten Stellenprofile oder gerne auch initiativ.</p>
      <div class="aside rv"><a class="btn" href="mailto:info@apb-architekten.ch?subject=Initiativbewerbung">Initiativ bewerben<span class="arr"></span></a></div>
    </div>
  </div>
</section>

<section class="section stone tight">
  <div class="wrap">
    <div class="values">
      <div class="value rv"><span class="n">01</span><p>Keine Planfabrik – anspruchsvolle Bauprojekte vom Vorprojekt bis zur Realisierung</p></div>
      <div class="value rv" style="--d:.08s"><span class="n">02</span><p>Kleine Projektteams, integral und interdisziplinär</p></div>
      <div class="value rv" style="--d:.16s"><span class="n">03</span><p>Moderner, grosszügiger Arbeitsplatz im loftartigen Studio</p></div>
      <div class="value rv" style="--d:.24s"><span class="n">04</span><p>Direkt am Naturschutzgebiet Greifensee – Platz zum Entfalten und Experimentieren</p></div>
    </div>
  </div>
</section>

<section class="section" id="stellen">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow rv">Stellenprofile</span><h2 class="h1" data-split style="margin-top:18px">Stellen</h2></div><p class="muted rv" style="max-width:24em">Aktuell besetzen wir keine Stelle aktiv – Initiativbewerbungen nehmen wir jederzeit gerne entgegen.</p></div>
    <div class="acc jobs" data-single>{jitems}</div>
  </div>
</section>

<section class="section dark" id="lehrstelle">
  <div class="wrap two-col">
    <div class="l"><span class="eyebrow rv">Lehrlingsausbildung</span><h2 class="h1" data-split style="margin-top:18px">Lehrstelle<br>ab August 2028</h2>
      <p class="rv" style="margin-top:24px;color:rgba(255,255,255,.75);max-width:30em">Im 2-jährigen Rhythmus bildet unser Büro Zeichner/-innen für die Fachrichtung Architektur mit eidgenössischem Fähigkeitszeugnis (EFZ) aus. Der Lehrbeginn für die nächste freie Stelle ist August 2028.</p>
      <div class="rv" style="margin-top:28px"><span class="badge lehre" style="background:rgba(255,255,255,.1);color:#fff">Zeichner/-in EFZ Fachrichtung Architektur</span></div></div>
    <div class="r rv">
      <h3 class="eyebrow plain" style="margin-bottom:14px">Bewerbungsunterlagen per Post</h3>
      <ol class="process" style="grid-template-columns:repeat(2,minmax(0,1fr))">
        <li>Anschreiben (zwingend handschriftlich)</li>
        <li>Lebenslauf (handschriftlich oder maschinengeschrieben) mit Foto, inkl. Angabe einer Referenzauskunft (z.B. Name des Klassenlehrers und Telefonnummer)</li>
        <li>Eignungstests wie z.B. Stellwerkstest, Multicheck oder ähnliches</li>
        <li>Alle Zeugnisse der letzten Schuljahre (Sek./Gymi.)</li>
        <li>Unterlagen aus Schnupperlehren/Zeichenunterricht etc. (nicht zwingend, nur sofern vorhanden)</li>
      </ol>
      <div class="prose" style="margin-top:28px;color:rgba(255,255,255,.75)"><p>Im Anschluss an ein mögliches Bewerbungsgespräch, welches im Zeitraum Juli/August/September 2027 stattfinden würde, laden wir zu einem Schnuppertag in unserem Büro ein. Vorgängig bieten wir jedoch keine Schnupperlehren an.</p>
      <p>Schüler, die sich angesprochen fühlen, würden wir gerne kennenlernen und erwarten die vollständigen Bewerbungsunterlagen per Post an: <br><strong style="color:#fff">apb architekten ag, Pia Kiebel, Seestrasse 110a, 8610 Uster</strong></p></div>
    </div>
  </div>
</section>
''' + cta('Fühlen Sie sich<br>angesprochen?', 'Kontakt aufnehmen', stone=True)
page('karriere.html', 'karriere.html', 'Karriere & Lehrstelle – apb architekten ag', 'Offene Stellen, Initiativbewerbungen und Lehrstelle Zeichner/-in EFZ Architektur bei apb architekten ag in Uster.', karr, 'karriere')

# ---------------------------------------------------------------- KONTAKT
kontakt = '''
<section class="page-hero">
  <div class="wrap">
    <span class="eyebrow">Kontakt</span>
    <h1 class="display" data-split>Anruf.<br>Postsendung.<br>Besuch.</h1>
    <div class="page-hero-grid"><p class="lead rv">Wir freuen uns auf Sie. Egal, welchen Weg Sie einschlagen.</p></div>
  </div>
</section>
<section class="section tight" style="padding-top:0">
  <div class="wrap contact-grid">
    <div class="info">
      <h2 class="sr-only">Kontaktangaben</h2><div class="c-block rv"><h3>Adresse</h3><p class="v">apb architekten ag<br>Seestrasse 110a<br>8610 Uster</p><p style="margin-top:14px"><a class="link" href="https://www.google.com/maps/dir/?api=1&amp;destination=47.348162,8.695723" target="_blank" rel="noopener">Route planen<span class="arr"></span></a></p></div>
      <div class="c-block rv"><h3>Telefon</h3><a class="v copy" href="tel:+41449446080" data-copy="+41 44 944 60 80">+41 (0)44 944 60 80<span class="hint">Kopieren</span></a><p class="muted small" style="margin-top:6px">Fax +41 (0)44 944 60 81</p></div>
      <div class="c-block rv"><h3>E-Mail</h3><a class="v copy" href="mailto:info@apb-architekten.ch" data-copy="info@apb-architekten.ch">info@apb-architekten.ch<span class="hint">Kopieren</span></a></div>
    </div>
    <div class="form rv">
      <form id="contact-form" novalidate>
        <h2 class="h3" style="margin-bottom:8px">Ihre Anfrage</h2>
        <p class="muted small">Worum geht es?</p>
        <div class="pills" role="radiogroup" aria-label="Anliegen">
          <label><input type="radio" name="anliegen" value="Neubau" checked><span>Neubau</span></label>
          <label><input type="radio" name="anliegen" value="Umbau / Sanierung"><span>Umbau / Sanierung</span></label>
          <label><input type="radio" name="anliegen" value="Bauherrenberatung"><span>Beratung</span></label>
          <label><input type="radio" name="anliegen" value="Liegenschaftsanalyse"><span>Liegenschaftsanalyse</span></label>
          <label><input type="radio" name="anliegen" value="Käuferbetreuung"><span>Käuferbetreuung</span></label>
          <label><input type="radio" name="anliegen" value="Bewerbung"><span>Bewerbung</span></label>
        </div>
        <div class="field"><input id="f-name" name="name" placeholder=" " autocomplete="name" required><label for="f-name">Name</label></div>
        <div class="field"><input id="f-mail" name="email" type="email" placeholder=" " autocomplete="email"><label for="f-mail">E-Mail</label></div>
        <div class="field"><input id="f-tel" name="telefon" type="tel" placeholder=" " autocomplete="tel"><label for="f-tel">Telefon</label></div>
        <div class="field"><textarea id="f-msg" name="nachricht" placeholder=" " required></textarea><label for="f-msg">Nachricht</label></div>
        <button class="btn" type="submit">Nachricht senden<span class="arr"></span></button>
        <p class="form-note">Die Anfrage wird in Ihrem E-Mail-Programm vorbereitet. Ihre Angaben werden ausschliesslich zur Bearbeitung Ihrer Anfrage verwendet.</p>
      </form>
    </div>
  </div>
</section>
<section class="section tight" style="padding-top:0">
  <div class="wrap"><div class="map rv" id="contact-map" role="region" aria-label="Karte: Seestrasse 110a, Uster"></div></div>
</section>
'''
page('kontakt.html', 'kontakt.html', 'Kontakt – apb architekten ag, Uster', 'apb architekten ag, Seestrasse 110a, 8610 Uster. Telefon +41 (0)44 944 60 80, info@apb-architekten.ch', kontakt, 'kontakt', leaflet=True)

# ---------------------------------------------------------------- POTENZIAL (Machbarkeit, mit Login)
# Hinweis: Login auf statischem Hosting ist nur eine Sichtsperre (Inhalt liegt im HTML). Für echte Daten serverseitig schützen.
potenzial = """
<section class="page-hero">
  <div class="wrap">
    <span class="eyebrow">Intern · Machbarkeit &amp; Potenzial</span>
    <h1 class="display" data-split>Was steckt in<br>Ihrem Grundstück?</h1>
    <div class="page-hero-grid"><p class="lead rv">Machbarkeitsstudien und Potenzialanalysen auf einen Blick: Baurecht, Ausnützung und mögliches Volumen – als Arbeitswerkzeug für Bauherrschaften und das apb-Team.</p></div>
  </div>
</section>
<section class="section tight" style="padding-top:0">
  <div class="wrap">
    <div class="pz" data-pz>
      <form class="pz-login" data-pz-login autocomplete="on" novalidate>
        <h2 class="pz-h">Anmelden</h2>
        <p class="muted">Der Bereich ist geschützt. Zugangsdaten erhalten Sie von apb architekten.</p>
        <label class="pz-f"><span>Benutzername</span><input name="u" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
        <label class="pz-f"><span>Passwort</span><input name="p" type="password" autocomplete="current-password" required></label>
        <p class="pz-err" role="alert" hidden>Benutzername oder Passwort stimmt nicht.</p>
        <button class="btn" type="submit">Anmelden<span class="arr"></span></button>
      </form>
      <div class="pz-app" data-pz-app hidden>
       <div class="pz-voll">
        <aside class="pz-side" aria-label="Potenzial-Werkzeug">
        <div class="pz-top"><span class="pz-badge">Beta</span><button type="button" class="btn ghost pz-out" data-pz-out>Abmelden</button></div>
        <h2 class="pz-h2" tabindex="-1">Was steht auf dieser Parzelle drin?</h2>
        <div class="pz-tool" data-pz-tool>
          <form class="pz-such" role="search" autocomplete="off">
            <label class="pz-f"><span>Adresse oder Parzelle – oder direkt in die Karte klicken</span><input class="pz-q" type="search" placeholder="z. B. Seestrasse 110a Uster · Uster B5618" aria-describedby="pz-st"></label>
            <ul class="pz-liste" aria-label="Suchresultate"></ul>
            <label class="pz-f pz-f-std"><span>Ausbaustandard <button type="button" class="pz-i" aria-expanded="false" aria-label="Erklärung">i</button><span class="pz-info" hidden>Der Ausbaustandard bestimmt die Wohnungsgrössen pro Typ (einfach – mittel – gehoben, z. B. 3.5 Zimmer 70 / 82 / 100 m²). Volumen und zulässige Geschossfläche ändern sich nicht – bei gleicher Fläche gibt es mit «einfach» mehr und kleinere, mit «gehoben» weniger und grössere Wohnungen. Er wirkt auf die Wohnungsschätzung, den Wohnungsmix und das PDF. Werte vorläufig, Kalibrierung mit apb-Studien folgt.</span></span><select class="pz-std" aria-label="Ausbaustandard"><option value="einfach">einfach</option><option value="mittel" selected>mittel</option><option value="gehoben">gehoben</option></select></label>
          </form>
          <p class="pz-status" id="pz-st" role="status"></p>
          <div class="pz-res" hidden></div>
          <div class="pz-vol" hidden></div>
          <div class="pz-edit" hidden></div>
          <div class="pz-mix" hidden></div>
        </div>
        <p class="pz-disc">Ersteinschätzung auf Basis öffentlicher Daten (amtliche Vermessung, ÖREB-Kataster Kanton Zürich, BZO der Gemeinden) – ersetzt keine Vorabklärung beim Bauamt.</p>
        </aside>
        <div class="pz-karte" data-pz-karte aria-label="3D-Karte"></div>
       </div>
      </div>
    </div>
  </div>
</section>
<script>
(function(){
  var H="76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d",K="apb-pz";
  var box=document.querySelector("[data-pz]"),f=box.querySelector("[data-pz-login]"),app=box.querySelector("[data-pz-app]"),err=f.querySelector(".pz-err");
  function zeig(an,fokus){f.hidden=an;app.hidden=!an;document.documentElement.classList.toggle("pz-on",an);if(an)document.dispatchEvent(new Event("pz-login"));if(fokus)(an?app.querySelector(".pz-h2"):f.u).focus();}
  try{if(sessionStorage.getItem(K)===H)zeig(true)}catch(e){}
  async function hash(t){var b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0")}).join("")}
  f.addEventListener("submit",async function(e){e.preventDefault();
    var h=await hash(f.u.value.trim().toLowerCase()+":"+f.p.value);
    if(h===H){err.hidden=true;try{sessionStorage.setItem(K,H)}catch(x){}f.reset();zeig(true,true)}
    else{err.hidden=false;f.p.value="";f.p.focus();f.classList.remove("pz-shake");void f.offsetWidth;f.classList.add("pz-shake")}});
  box.querySelector("[data-pz-out]").addEventListener("click",function(){try{sessionStorage.removeItem(K)}catch(x){}zeig(false,true)});
})();
</script>
"""
potenzial += '<script src="' + V('assets/js/potenzial.js') + '" defer></script>\n'
# ---------- CMS (Testversion): Projekte, Medien, Startseite bearbeiten -> assets/data/cms.json via GitHub ----------
_hero_std = re.search(r'data-slides="([^"]*)"', HERO).group(1)
cms_body = """
<div class="cms-wrap" data-cms>
  <section class="page-hero cms-login-hero"><div class="wrap">
    <span class="eyebrow">Intern · Inhalte bearbeiten</span>
    <h1 class="display" data-split>CMS</h1>
    <form class="pz-login" data-cms-login autocomplete="on" novalidate>
      <h2 class="pz-h">Anmelden</h2>
      <p class="muted">Projekte, Bilder, Pläne und Startseite bearbeiten. Testversion – Zugangsdaten erhalten Sie von apb architekten.</p>
      <label class="pz-f"><span>Benutzername</span><input name="u" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
      <label class="pz-f"><span>Passwort</span><input name="p" type="password" autocomplete="current-password" required></label>
      <p class="pz-err" role="alert" hidden>Benutzername oder Passwort stimmt nicht.</p>
      <button class="btn" type="submit">Anmelden<span class="arr"></span></button>
    </form>
  </div></section>
  <div class="cms" data-cms-app data-hero-std="__HERO__" hidden></div>
</div>
<script>
(function(){
  var H="76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d",K="apb-cms";
  var box=document.querySelector("[data-cms]"),f=box.querySelector("[data-cms-login]"),app=box.querySelector("[data-cms-app]"),hero=box.querySelector(".cms-login-hero"),err=f.querySelector(".pz-err");
  function zeig(an){hero.hidden=an;app.hidden=!an;document.documentElement.classList.toggle("cms-on",an);if(an)document.dispatchEvent(new Event("cms-login"));}
  try{if(sessionStorage.getItem(K)===H)zeig(true)}catch(e){}
  async function hash(t){var b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0")}).join("")}
  f.addEventListener("submit",async function(e){e.preventDefault();
    var h=await hash(f.u.value.trim().toLowerCase()+":"+f.p.value);
    if(h===H){err.hidden=true;try{sessionStorage.setItem(K,H)}catch(x){}f.reset();zeig(true)}
    else{err.hidden=false;f.p.value="";f.p.focus();f.classList.remove("pz-shake");void f.offsetWidth;f.classList.add("pz-shake")}});
  document.addEventListener("cms-logout",function(){try{sessionStorage.removeItem(K);sessionStorage.removeItem("apb-cms-token")}catch(x){}zeig(false);location.reload()});
})();
</script>
""".replace('__HERO__', _hero_std) + '<script src="' + V('assets/js/cms.js') + '" defer></script>\n'
page('cms.html', 'cms.html', 'CMS · apb architekten', 'Interner Bereich: Inhalte der Website bearbeiten.', cms_body, 'cms', extra_head='<meta name="robots" content="noindex, nofollow">')

page('potenzial.html', 'potenzial.html', 'Potenzial – Machbarkeit & Areal-Check · apb architekten', 'Interner Bereich der apb architekten ag: Machbarkeitsstudien und Potenzialanalysen für Grundstücke.', potenzial, 'potenzial', extra_head='' if PREVIEW else '<meta name="robots" content="noindex, nofollow">')

# ---------------------------------------------------------------- IMPRESSUM
imp = '''
<section class="page-hero"><div class="wrap"><span class="eyebrow">Rechtliches</span><h1 class="display" data-split>Impressum</h1></div></section>
<section class="section tight" style="padding-top:0"><div class="wrap"><div class="legal">
<p><strong>apb architekten ag</strong><br>Seestrasse 110a<br>8610 Uster<br><a href="mailto:info@apb-architekten.ch">info@apb-architekten.ch</a><br>www.apb-architekten.ch</p>
<h2>Haftungshinweis</h2>
<p>Trotz sorgfältiger inhaltlicher Kontrolle übernehmen wir keine Haftung für die Inhalte externer Links. Für den Inhalt der verlinkten Seiten sind ausschliesslich deren Betreiber verantwortlich.</p>
<h2 id="datenschutz">Datenschutzerklärung</h2>
<p>Die Betreiber dieser Seiten nehmen den Schutz Ihrer persönlichen Daten sehr ernst. Wir behandeln Ihre personenbezogenen Daten vertraulich und entsprechend der gesetzlichen Datenschutzvorschriften sowie dieser Datenschutzerklärung.</p>
<p>Die Nutzung unserer Webseite ist in der Regel ohne Angabe personenbezogener Daten möglich. Soweit auf unseren Seiten personenbezogene Daten (beispielsweise Name, Anschrift oder E-Mail-Adressen) erhoben werden, erfolgt dies, soweit möglich, stets auf freiwilliger Basis. Diese Daten werden ohne Ihre ausdrückliche Zustimmung nicht an Dritte weitergegeben.</p>
<p>Wir weisen darauf hin, dass die Datenübertragung im Internet (z.B. bei der Kommunikation per E-Mail) Sicherheitslücken aufweisen kann. Ein lückenloser Schutz der Daten vor dem Zugriff durch Dritte ist nicht möglich.</p>
<h2>Kontaktformular</h2>
<p>Wenn Sie uns per Kontaktformular Anfragen zukommen lassen, werden Ihre Angaben aus dem Anfrageformular inklusive der von Ihnen dort angegebenen Kontaktdaten zwecks Bearbeitung der Anfrage und für den Fall von Anschlussfragen bei uns gespeichert. Diese Daten geben wir nicht ohne Ihre Einwilligung weiter.</p>
<h2>Kartendienst</h2>
<p>Zur Darstellung von Karten und der 3D-Ansicht verwenden wir die Geodienste des Bundesamts für Landestopografie swisstopo (wmts.geo.admin.ch, 3d.geo.admin.ch). Beim Laden der Karte bzw. der 3D-Ansicht wird Ihre IP-Adresse an die Server von swisstopo übermittelt. Schriften und alle übrigen Inhalte werden direkt von unserem Server ausgeliefert.</p>
</div></div></section>
'''
page('impressum.html', '', 'Impressum & Datenschutz – apb architekten ag', 'Impressum und Datenschutzerklärung der apb architekten ag, Uster.', imp, 'impressum')

# 404
page('404.html', '', 'Seite nicht gefunden – apb architekten ag', 'Seite nicht gefunden.', '''
<section class="page-hero"><div class="wrap"><span class="eyebrow">404</span><h1 class="display" data-split>Diese Seite<br>gibt es nicht.</h1>
<div class="page-hero-grid"><p class="lead rv">Vielleicht finden Sie, was Sie suchen, in unseren Projekten.</p><div class="aside rv"><a class="btn" href="projekte.html">Zu den Projekten<span class="arr"></span></a></div></div></div></section>''', '404')
print('ok')

# ---------------------------------------------------------------- PRÄSENTATION (nicht verlinkt)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'praesentation.py')).read())
page('praesentation.html', '', 'Neue Website – Vorschlag für apb architekten ag', 'Vorschlag für die neue Website der apb architekten ag: Vergleich, Varianten, Funktionen und Fakten.', PRAES, 'praesentation')

# ---------------------------------------------------------------- WEITERLEITUNGEN ALTE ADRESSEN
# Alte URLs von apb-architekten.ch (Concrete5) -> neue Seiten. Relativ verlinkt, funktioniert auch in /vN/.
import json as _json
_ids = [p['id'] for p in _json.loads(open(os.path.join(OUT, 'assets/js/data.js')).read().split('window.APB = ', 1)[1].rstrip().rstrip(';'))['projects']]
REDIRECTS = {
    'architektur': 'projekte.html',
    'architektur/projekte': 'projekte.html#ansicht=liste',
    'architektur/projekte/wettbewerbe': 'projekt.html?p=wettbewerbe',
    'planung': 'leistungen.html#planung',
    'beratung': 'leistungen.html#beratung',
    'information': 'buero.html',
    'offene-stellen': 'karriere.html',
    'offene-stellen/stellen-besetzt/lehrlinge': 'karriere.html#lehrstelle',
    'offene-stellen/stellen-besetzt/administration': 'karriere.html#administration',
    'kontakt': 'kontakt.html',
    'impressum': 'impressum.html',
}
for _pid in _ids:
    REDIRECTS['architektur/projekte/' + _pid] = _P[_pid]['url'] if _pid in _P and _P[_pid].get('url') else 'projekt.html?p=' + _pid
for _j in ['projektleiter-in', 'junior-projektleiter-in', 'architekt-in', 'bauleiter-in', 'techniker-in', 'zeichner-in']:
    REDIRECTS['offene-stellen/stellen-offen/' + _j] = 'karriere.html#' + _j
for _n, _t in [(6, 'wohnen'), (7, 'arbeiten'), (8, 'reisen'), (9, 'kaufen'), (10, 'pflegen'), (11, 'leiten'), (12, 'glauben'), (16, 'turnen'), (18, 'beleuchten'), (19, 'lernen'), (22, 'auswahl')]:
    REDIRECTS['architektur/projekte/topic/%d/%s' % (_n, _t)] = 'projekte.html#thema=' + _t
for _path, _target in REDIRECTS.items():
    _up = '../' * (_path.count('/') + 1)
    _dst = os.path.join(OUT, _path, 'index.html')
    os.makedirs(os.path.dirname(_dst), exist_ok=True)
    open(_dst, 'w').write(f'''<!doctype html><html lang="de-CH"><head><meta charset="utf-8"><title>Weiterleitung – apb architekten ag</title>
<meta name="robots" content="noindex"><link rel="canonical" href="{BASE_URL}{_target.split('#')[0]}"><meta http-equiv="refresh" content="0; url={_up}{_target}">
<script>location.replace("{_up}{_target}");</script>
<style>body{{background:#0c0c0b;color:#edebe6;font:16px/1.5 Helvetica,Arial,sans-serif;padding:40px}}a{{color:#f15d30}}</style></head>
<body><p>Diese Seite ist umgezogen: <a href="{_up}{_target}">weiter zur neuen Seite</a>.</p></body></html>
''')
print('redirects', len(REDIRECTS))

CSP = """default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://wmts.geo.admin.ch https://3d.geo.admin.ch; connect-src 'self' https://api.github.com https://wmts.geo.admin.ch https://3d.geo.admin.ch https://api3.geo.admin.ch https://maps.zh.ch; worker-src 'self' blob:; font-src 'self' data:; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self' mailto:; frame-ancestors 'self'"""
# 301-Weiterleitungen der alten Adressen für den Live-Server (Apache .htaccess); erhält das Google-Ranking
with open(os.path.join(OUT, '.htaccess'), 'w') as _h:
    _h.write('''# Sicherheit (getestet: Karten, 3D-Ansicht, Video, alle Seiten laufen mit diesen Regeln)
Options -Indexes
<IfModule mod_headers.c>
  Header always set Content-Security-Policy "%s"
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
  Header always set X-Content-Type-Options "nosniff"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()"
  Header always unset X-Powered-By
</IfModule>
# Arbeitsdateien nie ausliefern
RedirectMatch 404 ^/(tools|content|\\.git|\\.github)(/|$)
RewriteEngine On
# immer verschlüsselt und immer mit www
RewriteCond %%{HTTPS} off [OR]
RewriteCond %%{HTTP_HOST} ^apb-architekten\\.ch$ [NC]
RewriteRule ^(.*)$ https://www.apb-architekten.ch/$1 [R=301,L,NE]

# Alte Adressen der bisherigen Website -> neue Seiten (301 = dauerhaft umgezogen)
''' % CSP)
    for _path, _target in sorted(REDIRECTS.items()):
        _t = _target.split('#')[0]
        if '?' in _t:
            _base, _q = _t.split('?', 1)
            _h.write(f'RewriteRule ^{re.escape(_path)}/?$ /{_base}?{_q} [R=301,L]\n')
        else:
            _h.write(f'RewriteRule ^{re.escape(_path)}/?$ /{_t} [R=301,NE,L]\n')
