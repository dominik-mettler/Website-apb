"""Vorschau des Potenzial-Tools unter varianten/potenzial/ (Hauptseite bleibt unverändert).
Kopiert Skript, BZO-Tabelle und die CSS-Ergänzungen («/* Potenzial v2 */» am Ende von style.css).
Aufruf nach dem Bauen: python3 tools/potenzial_variante.py
"""
import hashlib, os, re, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Z = os.path.join(R, 'varianten', 'potenzial')
os.makedirs(Z, exist_ok=True)
js = open(os.path.join(R, 'assets/js/potenzial.js'), encoding='utf-8').read()
js = js.replace('ROOT + "assets/data/bzo.json"', 'ROOT + "varianten/potenzial/bzo.json"').replace('ROOT + "assets/data/bzo-laufend.json"', 'ROOT + "varianten/potenzial/bzo-laufend.json"')
open(os.path.join(Z, 'potenzial.js'), 'w', encoding='utf-8').write(js)
shutil.copy(os.environ.get('BZO_SRC', os.path.join(R, 'assets/data/bzo.json')), os.path.join(Z, 'bzo.json'))   # BZO_SRC: z. B. bzo.json der Zonen-Session
shutil.copy(os.path.join(R, 'assets/data/bzo-laufend.json'), os.path.join(Z, 'bzo-laufend.json'))
css = open(os.path.join(R, 'assets/css/style.css'), encoding='utf-8').read()
open(os.path.join(Z, 'potenzial.css'), 'w', encoding='utf-8').write(css.split('/* Potenzial v2 */', 1)[1] if '/* Potenzial v2 */' in css else '')
h = lambda s: hashlib.md5(s.encode()).hexdigest()[:8]
html = open(os.path.join(R, 'potenzial.html'), encoding='utf-8').read()
html = html.replace('<head>', '<head>\n<base href="../../">', 1)
html = re.sub(r'assets/js/potenzial\.js\?v=\w+', 'varianten/potenzial/potenzial.js?v=' + h(js), html)
html = html.replace('</head>', '<link rel="stylesheet" href="varianten/potenzial/potenzial.css?v=' + h(css) + '">\n</head>', 1)
html = re.sub(r'<link rel="canonical"[^>]*>', '', html)
open(os.path.join(Z, 'index.html'), 'w', encoding='utf-8').write(html)
print('varianten/potenzial/ geschrieben')
