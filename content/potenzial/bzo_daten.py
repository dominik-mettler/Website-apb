"""Bauvorschriften Wohnzonen im Einzugsgebiet (aus den BZO-PDFs der Gemeinden, Stand Recherche 23.11.2026).
Werte nur für Regelbauweise der Wohnzonen. Masse in m, Ziffern: az = Ausnützungsziffer (Anteil), bmz = Baumassenziffer (m3/m2),
uez = Überbauungsziffer, gfz_gruen = Grünflächenziffer min. vg/dg/ug = Voll-/Dach-/anrechenbare Untergeschosse max.
fh = Fassadenhöhe traufseitig max., fh_giebel = giebelseitig max., fh_attika = fassadenbündig bei Attika, gh = Gebäudehöhe (alt, vor IVHB),
laenge = Gebäude-/Gesamtlänge max., ga_k / ga_g = kleiner / grosser Grundabstand min., mlz = Mehrlängenzuschlag [Anteil, zuschlagsfreie Länge], mlz_max = max. Zuschlag (m).
Weitere Felder (zonenweise): attika (Anzahl anrechenbare Attikageschosse; alternativ zum DG), gf_modus 'baufeld' (Kernzone ohne Dichteziffer), dachform 'sattel',
wohnen False (keine Wohnzone), wohnanteil_min / wohnanteil_max (Anteil Wohnen), gewerbe True + az_bonus, hinweis, artikel, vorzone, tiefe_min/max, laenge_min.
Neue Felder (Gemeinde-Ebene; in einer Zone unter gleichem Namen überschreibbar; fehlt ein Feld = nicht belegt bzw. nicht vorhanden):
  ivhb                 True = Gemeinde wendet IVHB-Begriffe an (BMZ/Fassadenhöhe/Attika), False = alte Begriffe (Gebäudehöhe/Firsthöhe), je nach Text der BZO
  abstand_red_vg       m, um die der Grundabstand je weggelassenes Vollgeschoss sinkt (nie unter kantonales Minimum)
  abstand_red_3m       m, um die der Grundabstand je weggelassene 3.0 m Fassadenhöhe sinkt (nie unter kantonales Minimum)
  grosser_abstand_frei True = die BZO schreibt nur «auf einer Seite grosser Abstand» vor, Seite frei wählbar
                       ['S', 'W'] = nur diese Seiten zur Wahl (Grüningen Art. 19 und 33)
  grosser_abstand_seiten 2 = grosser Abstand auf den beiden am meisten gegen Süden gerichteten Seiten (Greifensee Art. 26)
                       'strasse' = zusätzlich: liegt die Seite an einer Strasse, gilt nur Baulinie bzw. Strassenabstand (Gossau Art. 26)
  areal_zonen          Zonen, in denen eine Arealüberbauung (§ 69 ff. PBG) nach BZO möglich ist (fehlt = nicht belegt; [] = nach BZO nicht vorgesehen)
  areal_min            Mindestarealfläche m2 (zonenweise)
  areal_bonus_rel      Ausnützungs-/BMZ-Bonus relativ (0.1 = +10 %), areal_bonus_abs absolut (BMZ + m3/m2)
  areal_vg_plus        zusätzliche Vollgeschosse; areal_vg / areal_fh absolut erlaubte Vollgeschosse / Fassadenhöhe (statt Zuschlag)
  areal_vg_frei        True = Vollgeschosszahl frei innerhalb der Höhen
  areal_fh_plus        Zuschlag Fassadenhöhe m; areal_fh_min_areal = nur ab dieser Arealfläche m2
  areal_laenge         'frei', Zahl (max. Länge) oder '+10' (Zuschlag in m) oder 'x2' (bis doppelt)
  gewerbe_bonus_rel    Zuschlag für dauernd gewerblich genutzte Fläche (0.2 = bis +1/5); gewerbe_bmz_anrechnung = Anrechnungsfaktor Arbeitsräume
  eg_bonus_bmz         BMZ-Zuschlag für überhohes Erdgeschoss
  kleinbauten_bmz      BMZ-Zuschlag für Klein-/Anbauten/besondere Gebäude
  mindest_az_anteil    Mindestausnützung als Anteil der zulässigen AZ
  dachaufbauten        max. Anteil der Fassadenlänge für Dachaufbauten
  rechtsstand          'in_kraft' | 'festgesetzt' | 'teilweise' | 'pruefen' (siehe BZO-FORMAT.md)
  pp_regel             Pflichtparkplätze (Kurztext mit Artikel); ug_wohnen = Text zu Wohnnutzung im Untergeschoss
Ausgabe: python3 content/potenzial/bzo_daten.py -> content/potenzial/bzo.json (Handerfassung; assets/data/bzo.json erzeugt tools/zonen_bzo_bauen.py, nur mit --web auch hier)
"""
import json, sys, os
G = {}
G['uster'] = {'name': 'Uster', 'stand': 'Teilrevision Nutzungsplanung, festgesetzt 13.4.2026 (IVHB; gilt mit Vorwirkung, Genehmigung ausstehend)', 'quelle': 'https://oerebdocs.zh.ch/getDoc?docid=17301', 'artikel': 'Art. 29 + 33',
  'grosser_abstand': 'kein grosser/kleiner Abstand: Grundabstand + Mehrlängenzuschlag 1/3 bis Höchstmass',
  'areal': 'Art. 40–41: ab 4000 m²; W3/W4 +2 Vollgeschosse (W2 nicht), Gebäudelänge frei, Abstände arealintern nach kantonalem Recht',
  'gewerbe_bonus': 'Zonen …G (Art. 33): Ausnützung +1/5, sofern die Mehrfläche dauernd gewerblich genutzt wird',
  'zonen': {}}
_u = {'L2/30': (.30, 2, 1, 30, 5, 9, 8.1), 'W2/30': (.30, 2, 1, 30, 5, 9, 8.1), 'W2/40': (.40, 2, 1, 30, 5, 9, 8.1),
      'W2/50': (.50, 2, 1, 40, 4, 9, 8.1), 'W3/50': (.50, 3, 2, 40, 5, 10, 11.4), 'W3/70': (.70, 3, 1, 60, 4, 10, 11.4), 'W4/70': (.70, 4, 2, 60, 5, 12, 14.7)}
for _k, (_az, _vg, _dg, _l, _ga, _gmax, _fh) in _u.items():
    _z = {'az': _az, 'vg': _vg, 'dg': _dg, 'attika': 1, 'ug': 1, 'laenge': _l, 'ga_k': _ga, 'ga_max': _gmax, 'mlz': [1/3, None], 'fh': _fh, 'fh_flach': round(_fh + 1, 1)}
    G['uster']['zonen'][_k] = _z
    if _k != 'L2/30':
        G['uster']['zonen'][_k + 'G'] = dict(_z, gewerbe=True, az_bonus=1/5)
# Ortsbildschutz- und Zentrumszonen (Art. 13–28): Kernzonen ohne Dichteziffer – Kapazität aus den Grundmassen
_K = 'Kernzone: keine Ausnützungsziffer – massgebend sind Geschosse, Gebäudelänge, Grenzabstand und Fassadenhöhe. Gestaltungsvorschriften (Art. 6 ff.): First parallel zur längeren Fassade, Dachaufbauten begrenzt, hochrechteckige Fenster; Kernzonenplan beachten.'
G['uster']['zonen'].update({
  'K3/4': {'vorzone': 0, 'vg': 3, 'dg': 2, 'ug': 1, 'laenge': 40, 'ga_k': 3.5, 'fh': 11.4, 'gf_modus': 'baufeld', 'dachform': 'sattel', 'wohnanteil_min': 0.40,
           'hinweis': 'Werte südlich der Zürich-/Florastrasse. Nördlich: 4 Vollgeschosse, Gebäudelänge 60 m, Fassadenhöhe 14.7 m, Wohnanteil min. 30 %. Gebiet «Kern Uster Süd»: Gestaltungsplanpflicht (Art. 14a). ' + _K, 'artikel': 'Art. 13–14a'},
  'K3': {'vorzone': 0, 'vg': 3, 'dg': 2, 'ug': 1, 'laenge': 35, 'ga_k': 3.5, 'fh': 11.4, 'gf_modus': 'baufeld', 'dachform': 'sattel', 'hinweis': _K, 'artikel': 'Art. 15–17'},
  'D2': {'vorzone': 3, 'vg': 2, 'dg': 2, 'ug': 1, 'laenge': 30, 'laenge_min': 15, 'tiefe_min': 10, 'tiefe_max': 14, 'ga_k': 3.5, 'fh': 8.1, 'gf_modus': 'baufeld', 'dachform': 'sattel',
         'hinweis': 'Dorfzone (Nänikon, Werrikon, Winikon, Freudwil, Wermatswil, Nossikon, Sulzbach, Riedikon): Gebäudebreite 10–14 m, Länge 15–30 m, Satteldach mit First parallel zur Längsfassade, Dachaufbauten max. 1/4 (Freudwil/Winikon 1/6) der Fassadenlänge, Terrainveränderung max. 1.0 m. ' + _K, 'artikel': 'Art. 18–25'},
  'Z3': {'vorzone': 0, 'az': 1.00, 'vg': 3, 'dg': 2, 'attika': 1, 'ug': 1, 'fh': 13.5, 'fh_flach': 14.5, 'ga_k': 3.5, 'wohnanteil_min': 0.20, 'hinweis': 'Zentrumszone: Wohnanteil mind. 20 %, keine Wohnungen im Untergeschoss; Abstände nach kantonalem Recht (§ 265 PBG), Baufluchten möglich.', 'artikel': 'Art. 26–28'},
  'Z5': {'vorzone': 0, 'az': 1.50, 'vg': 5, 'dg': 2, 'attika': 1, 'ug': 1, 'fh': 21.5, 'fh_flach': 22.5, 'ga_k': 3.5, 'wohnanteil_min': 0.20, 'hinweis': 'Zentrumszone: Wohnanteil mind. 20 %, keine Wohnungen im Untergeschoss; seitlicher Grenzbau bis 20 m Bautiefe ohne Zustimmung der Nachbarn; Abstände nach kantonalem Recht (§ 265 PBG).', 'artikel': 'Art. 26–28'},
})
for _k in ('G2', 'G3', 'I4', 'I5'):
    G['uster']['zonen'][_k] = {'wohnen': False, 'hinweis': 'Arbeitsplatzzone (Art. 34 ff.): für Gewerbe und Industrie bestimmt – Wohnungen sind nicht vorgesehen (höchstens betriebsnotwendiges Wohnen).', 'artikel': 'Art. 34'}
G['uster']['zonen']['Oe'] = {'wohnen': False, 'vg': 5, 'fh': 18.0, 'hinweis': 'Zone für öffentliche Bauten und Anlagen (Art. 38): für öffentliche Zwecke (Schulen, Verwaltung usw.) – keine privaten Wohnbauten.', 'artikel': 'Art. 38'}
for _k in ('E1', 'E2'):
    G['uster']['zonen'][_k] = {'wohnen': False, 'hinweis': 'Erholungszone: keine Wohnbauten.', 'artikel': 'Art. 39'}
G['gossau'] = {'name': 'Gossau ZH', 'stand': 'BZO Teilrevision 17.11.2025, in Kraft 1.9.2026 (IVHB)', 'quelle': 'https://oerebdocs.zh.ch/getDoc?docid=6888', 'artikel': 'Art. 10',
  'areal': 'Art. 20–22: W/WG 1.7 ab 4000 m², W/WG 2.4 ab 6000 m²; BMZ +0.7, FH +3.3 m, +1 Vollgeschoss, Länge bis 2×',
  'zonen': {
    'W 1.3': {'bmz': 1.3, 'laenge': 24, 'fh': 4.8, 'fh_giebel': 9.3, 'fh_attika': 8.1, 'ga_k': 6, 'ga_g': 12},
    'W 1.7': {'bmz': 1.7, 'laenge': 32, 'fh': 8.1, 'fh_giebel': 15.1, 'fh_attika': 11.4, 'ga_k': 5, 'ga_g': 10},
    'WG 1.7': {'bmz': 1.7, 'laenge': 32, 'fh': 8.1, 'fh_giebel': 15.1, 'fh_attika': 11.4, 'ga_k': 5, 'ga_g': 10, 'gewerbe': True},
    'W 2.4': {'bmz': 2.4, 'laenge': 40, 'fh': 11.4, 'fh_giebel': 18.4, 'fh_attika': 14.8, 'ga_k': 6, 'ga_g': 12},
    'WG 2.4': {'bmz': 2.4, 'laenge': 40, 'fh': 11.4, 'fh_giebel': 18.4, 'fh_attika': 14.8, 'ga_k': 6, 'ga_g': 12, 'gewerbe': True}}}
G['volketswil'] = {'name': 'Volketswil', 'stand': 'BZO konsolidiert (inkl. Parkplatzverordnung), IVHB-Teilrevision genehmigt 19.3.2024', 'quelle': 'https://www.volketswil.ch/public/upload/assets/11757/70.1%2B70.2%20BZO%20Bau-%20und%20Zonenordnung%20inkl.%20Parkplatzverordnung.pdf?fp=2', 'artikel': 'Art. 18',
  'zonen': {
    'W1/30': {'az': .30, 'vg': 1, 'dg': 1, 'ug': 1, 'ga_k': 4, 'ga_g': 8, 'laenge': 20, 'fh': 5.0, 'mlz': [1/4, 20], 'mlz_max': 5},
    'W2/30': {'az': .30, 'vg': 2, 'dg': 1, 'ga_k': 4, 'ga_g': 8, 'laenge': 20, 'fh': 7.5, 'mlz': [1/4, 20], 'mlz_max': 5},
    'W2/35': {'az': .35, 'vg': 2, 'dg': 1, 'ga_k': 4.5, 'ga_g': 9, 'laenge': 32, 'fh': 7.5, 'mlz': [1/4, 20], 'mlz_max': 5},
    'W2/45': {'az': .45, 'vg': 2, 'dg': 2, 'ga_k': 5, 'ga_g': 10, 'laenge': 35, 'fh': 7.8, 'mlz': [1/4, 18], 'mlz_max': 5},
    'W3/55': {'az': .55, 'vg': 3, 'dg': 2, 'ga_k': 6, 'ga_g': 12, 'laenge': 40, 'fh': 11.0, 'mlz': [1/4, 16], 'mlz_max': 5}}}
G['greifensee'] = {'name': 'Greifensee', 'stand': 'BZO festgesetzt 26.11.2025, genehmigt 17.4.2026 (BDV 0071/25), in Kraft 10.7.2026 (IVHB)', 'quelle': 'https://oerebdocs.zh.ch/getDoc?docid=4793', 'artikel': 'Art. 25–27',
  'grosser_abstand': 'für die beiden am meisten gegen Süden gerichteten Gebäudeseiten (Art. 26)',
  'zonen': {
    'W1': {'uez': .20, 'vg': 1, 'dg': 1, 'fh': 4.5, 'gesamthoehe': 8.5, 'ga_g': 8, 'ga_k': 3.5, 'mlz': [1/5, 12], 'mlz_g': [1/5, 18], 'mlz_max': 5},
    'W2': {'az': .40, 'vg': 2, 'dg': 1, 'fh': 7.5, 'gesamthoehe': 12, 'ga_g': 10, 'ga_k': 4, 'mlz': [1/5, 12], 'mlz_g': [1/5, 18], 'mlz_max': 5},
    'W3': {'az': .55, 'vg': 3, 'dg': 1, 'fh': 10.5, 'gesamthoehe': 17, 'ga_g': 10, 'ga_k': 4, 'mlz': [1/5, 12], 'mlz_g': [1/5, 18], 'mlz_max': 5},
    'W4': {'az': .65, 'vg': 4, 'dg': 1, 'fh': 13.5, 'gesamthoehe': 18.5, 'ga_g': 12, 'ga_k': 5, 'mlz': [1/5, 12], 'mlz_g': [1/5, 18], 'mlz_max': 5}}}
G['schwerzenbach'] = {'name': 'Schwerzenbach', 'stand': 'Teilrevision BZO (IVHB), festgesetzt 30.11.2025, genehmigt Baudirektion 20.3.2026 (BDV 0054/26), teilweise in Kraft (Publikation 28.8.2026)', 'quelle': 'https://oerebdocs.zh.ch/getDoc?docid=14888', 'artikel': 'Art. 15',
  'zonen': {
    'W1L': {'bmz': 1.1, 'vg': 2, 'dg': 1, 'laenge': 20, 'gh': 7.5, 'firsthoehe': 5, 'ga_g': 10, 'ga_k': 4.5},
    'W1D': {'bmz': 1.5, 'vg': 2, 'dg': 1, 'ug': 1, 'laenge': 20, 'gh': 7.5, 'firsthoehe': 5, 'ga_g': 10, 'ga_k': 4.5},
    'W2': {'bmz': 1.8, 'vg': 2, 'dg': 1, 'ug': 1, 'laenge': 24, 'gh': 7.5, 'firsthoehe': 5, 'ga_g': 10, 'ga_k': 4.5},
    'W3': {'bmz': 2.5, 'vg': 3, 'dg': 1, 'ug': 1, 'laenge': 40, 'gh': 10.5, 'firsthoehe': 6, 'ga_g': 12, 'ga_k': 4.5},
    'W4': {'bmz': 3.1, 'vg': 4, 'dg': 1, 'laenge': 50, 'gh': 13.5, 'firsthoehe': 6, 'ga_g': 14, 'ga_k': 4.5}}}
G['faellanden'] = {'name': 'Fällanden', 'stand': 'BZO 1994, Teilrevisionen bis 2023 (IVHB)', 'quelle': 'https://oerebdocs.zh.ch/getDoc?docid=1964', 'artikel': 'Art. 14',
  'zonen': {
    'W1': {'bmz': 1.2, 'vg': 1, 'dg': 1, 'ug': 1, 'laenge': 30, 'fh': 4.5, 'fh_giebel': 9.5, 'ga_g': 9, 'ga_k': 5},
    'W2L': {'bmz': 1.5, 'vg': 2, 'dg': 1, 'ug': 1, 'laenge': 30, 'fh': 7.5, 'fh_giebel': 12.5, 'ga_g': 9, 'ga_k': 5},
    'W2D': {'bmz': 1.8, 'vg': 2, 'dg': 1, 'ug': 1, 'laenge': 30, 'fh': 7.5, 'fh_giebel': 12.5, 'ga_g': 9, 'ga_k': 5},
    'W3L': {'bmz': 2.1, 'vg': 3, 'dg': 1, 'laenge': 40, 'fh': 10.5, 'fh_giebel': 17.5, 'ga_g': 10, 'ga_k': 5},
    'W3D': {'bmz': 2.5, 'vg': 3, 'dg': 1, 'laenge': 40, 'fh': 10.5, 'fh_giebel': 17.5, 'ga_g': 10, 'ga_k': 5}}}
G['moenchaltorf'] = {'name': 'Mönchaltorf', 'stand': 'BZO 2026, festgesetzt 8.12.2025, genehmigt 22.5. und 16.9.2026 (BDV 0014/26, 0013/26), im ÖREB-Kataster in Kraft (Stand 1.9.2026) (IVHB)', 'quelle': 'https://oerebdocs.zh.ch/getDoc?docid=5981', 'artikel': 'Art. 35–37',
  'grosser_abstand': 'für die stärker gegen Süden gerichtete längere Gebäudeseite (Art. 36); Mehrlängenzuschlag ab 16 m (Art. 37)',
  'zonen': {
    'W2E/30': {'az': .30, 'vg': 2, 'dg': 0, 'ug': 0, 'fh': 6.0, 'fh_giebel': 9.0, 'laenge': 25, 'ga_k': 5, 'ga_g': 10},
    'W2/30': {'az': .30, 'vg': 2, 'dg': 1, 'ug': 0, 'fh': 7.5, 'fh_giebel': 12.5, 'fh_attika': 10.5, 'laenge': 25, 'ga_k': 5, 'ga_g': 10},
    'W3/50': {'az': .50, 'vg': 3, 'dg': 1, 'ug': 0, 'fh': 10.5, 'fh_giebel': 15.5, 'fh_attika': 13.5, 'laenge': 30, 'ga_k': 5, 'ga_g': 10},
    'WG3/50': {'az': .50, 'vg': 3, 'dg': 1, 'ug': 0, 'fh': 10.5, 'fh_giebel': 15.5, 'fh_attika': 13.5, 'laenge': 30, 'ga_k': 5, 'ga_g': 10, 'gewerbe': True}}}
G['egg'] = {'name': 'Egg', 'stand': 'BZO festgesetzt 2.9.2024, genehmigt 6.8.2025 (KS-0175/25), in Kraft 1.10.2025 (IVHB)', 'quelle': 'https://oerebdocs.zh.ch/getDoc?docid=8223', 'artikel': 'Art. 19bis–20',
  'dach': 'Steildächer 25°–40° und Flachdächer zulässig',
  'zonen': {
    'W30': {'az': .30, 'vg': 1, 'dg': 2, 'attika': 1, 'ug': 1, 'laenge': 35, 'fh': 4.8, 'fh_giebel': 11.8, 'fh_attika': 8.1, 'ga_k': 5, 'ga_g': 10},
    'W40': {'az': .40, 'vg': 2, 'dg': 2, 'attika': 1, 'laenge': 35, 'fh': 8.1, 'fh_giebel': 15.1, 'fh_attika': 11.4, 'ga_k': 5, 'ga_g': 8},
    'W60': {'az': .60, 'vg': 3, 'dg': 2, 'attika': 1, 'laenge': 40, 'fh': 10.5, 'fh_giebel': 17.5, 'fh_attika': 13.8, 'ga_k': 5, 'ga_g': 10},
    'WG40': {'az': .40, 'vg': 2, 'dg': 2, 'attika': 1, 'laenge': 45, 'fh': 8.1, 'fh_giebel': 15.1, 'fh_attika': 11.4, 'ga_k': 6, 'ga_g': 12, 'gewerbe': True},
    'WG60': {'az': .60, 'vg': 3, 'dg': 2, 'attika': 1, 'laenge': 45, 'fh': 10.5, 'fh_giebel': 17.5, 'fh_attika': 13.8, 'ga_k': 6, 'ga_g': 12, 'gewerbe': True}}}
G['maur'] = {'name': 'Maur', 'stand': 'BZO festgesetzt 20.9.2022 (IVHB), teilweise genehmigt', 'quelle': 'https://www.maur.ch/public/upload/assets/7271/Bau-%20und%20Zonenordnung%20%28BZO%29.pdf', 'artikel': 'Art. 13',
  'dach': 'Schrägdach: FH + Mass aus 45° Dachneigung, max. +5 m; Attika: fassadenbündig max. +3.3 m',
  'zonen': {
    'W1/25': {'az': .25, 'gfz_gruen': .40, 'vg': 1, 'dg': 1, 'ug': 1, 'laenge': 25, 'fh': 5.4, 'ga_g': 10, 'ga_k': 6},
    'W2/35': {'az': .35, 'gfz_gruen': .40, 'vg': 2, 'dg': 1, 'ug': 1, 'laenge': 25, 'fh': 7.5, 'ga_g': 10, 'ga_k': 6},
    'W2/45': {'az': .45, 'gfz_gruen': .40, 'vg': 2, 'dg': 2, 'ug': 1, 'laenge': 30, 'fh': 7.5, 'ga_g': 8, 'ga_k': 4},
    'W3/60': {'az': .60, 'gfz_gruen': .40, 'vg': 3, 'dg': 2, 'ug': 1, 'laenge': 40, 'fh': 10.5, 'ga_g': 10, 'ga_k': 6}}}
G['wetzikon'] = {'name': 'Wetzikon', 'stand': 'ENTWURF Teilrevision 2024 (öffentliche Auflage 16.1.2025) – noch nicht rechtskräftig, geltende BZO prüfen', 'quelle': 'https://wetzikon.ch/wAssets/docs/Amtliche-Publikationen/Teilrevision-BZO-zur-IVHB-neue-BZO.pdf', 'artikel': 'Art. 8',
  'zonen': {
    'W1.3 A': {'bmz': 1.3, 'fh': 4.8, 'fh_giebel': 9.8, 'fh_flach': 7.5, 'laenge': 25, 'ga_k': 5, 'ga_g': 8},
    'W1.3 B': {'bmz': 1.3, 'fh': 8.1, 'fh_giebel': 13.1, 'fh_flach': 10.5, 'laenge': 30, 'ga_k': 5, 'ga_g': 8},
    'W1.6': {'bmz': 1.6, 'fh': 8.1, 'fh_giebel': 13.1, 'fh_flach': 11.4, 'laenge': 40, 'ga_k': 5, 'ga_g': 8},
    'W2.4': {'bmz': 2.4, 'fh': 11.4, 'fh_giebel': 18.4, 'fh_flach': 14.7, 'laenge': 40, 'ga_k': 5, 'ga_g': 8},
    'WG2.4': {'bmz': 2.4, 'fh': 11.4, 'fh_giebel': 11.4, 'fh_flach': 11.4, 'laenge': 40, 'ga_k': 5, 'ga_g': 8, 'gewerbe': True},
    'WG2.9': {'bmz': 2.9, 'fh': 11.4, 'fh_giebel': 18.4, 'fh_flach': 14.7, 'laenge': 50, 'ga_k': 5, 'ga_g': 8, 'gewerbe': True},
    'W2.8': {'bmz': 2.8, 'fh': 14.7, 'fh_giebel': 21.7, 'fh_flach': 18.0, 'laenge': 40, 'ga_k': 5, 'ga_g': 8},
    'WG3.3': {'bmz': 3.3, 'fh': 14.7, 'fh_giebel': 21.7, 'fh_flach': 18.0, 'laenge': 50, 'ga_k': 5, 'ga_g': 8, 'gewerbe': True}}}
G['grueningen'] = {'name': 'Grüningen', 'stand': 'BZO Teilrevision 14.6.2022 (IVHB)', 'quelle': 'https://oerebdocs.zh.ch/getDoc?docid=7582', 'artikel': 'Art. 33',
  'grosser_abstand': 'für die wahlweise stärker nach Süden oder Westen orientierte Längsseite',
  'dach': 'nur Giebeldächer; Attikageschosse nicht zulässig; FH giebelseitig + Mass aus 45°, max. +5 m (W1) / +6 m',
  'areal': 'ab 3000 m²; AZ +1/10, ökologisch nochmals +1/10',
  'zonen': {
    'W1/25': {'az': .25, 'gfz_gruen': .40, 'vg': 1, 'dg': 1, 'ug': 1, 'fh': 4.8, 'laenge': 30, 'ga_g': 10, 'ga_k': 5},
    'W2/50': {'az': .50, 'gfz_gruen': .40, 'vg': 2, 'dg': 2, 'fh': 8.1, 'laenge': 30, 'ga_g': 10, 'ga_k': 5},
    'W3/65': {'az': .65, 'gfz_gruen': .40, 'vg': 3, 'dg': 2, 'fh': 11.4, 'laenge': 40, 'ga_g': 10, 'ga_k': 5}}}
G['pfaeffikon'] = {'name': 'Pfäffikon ZH', 'stand': 'BZO festgesetzt 16.9.2024 (IVHB), teilweise nicht genehmigt', 'quelle': 'https://oerebdocs.zh.ch/getDoc?docid=8899', 'artikel': 'Art. 27',
  'grosser_abstand': 'für die am meisten Richtung Südost bis Südwest gerichtete Hauptwohnseite; Geschosszahl frei im Rahmen der Höhen',
  'zonen': {
    'W1.25': {'bmz': 1.25, 'fh': 8.5, 'gesamthoehe': 12.5, 'ga_k': 5, 'ga_g': 9},
    'W1.45': {'bmz': 1.45, 'fh': 8.5, 'gesamthoehe': 12.5, 'ga_k': 5, 'ga_g': 9},
    'W1.7': {'bmz': 1.7, 'fh': 8.5, 'gesamthoehe': 12.5, 'ga_k': 5, 'ga_g': 9},
    'W2.2': {'bmz': 2.2, 'fh': 9.0, 'gesamthoehe': 13, 'ga_k': 5, 'ga_g': 10},
    'W2.7': {'bmz': 2.7, 'fh': 12.0, 'gesamthoehe': 18, 'ga_k': 5, 'ga_g': 10}}}
G['seegraeben'] = {'name': 'Seegräben', 'stand': 'OFFEN – BZO-PDF auf seegraeben.ch nicht abrufbar (404); nachtragen', 'quelle': 'https://seegraeben.ch', 'zonen': {}}


# ---------- Ergänzungen/Korrekturen (Recherche BZO-Volltexte; je Wert Artikel angegeben) ----------
def _z(g, names, **kw):
    for n in names:
        G[g]['zonen'][n].update(kw)

def _g(g, **kw):
    G[g].update(kw)

# Uster (Teilrevision 2026, Synopse): Art. 29 Grundmasse, 33 Gewerbe, 40–41 Areal, 44 Dachaufbauten, 45 Zuschläge
_U = G['uster']['zonen']
del _U['W2/50']   # Art. 1/41 kennen nur W2/50G; Synopse-Kopf «W2/50» in Art. 29 mehrdeutig
_UW = [k for k in _U if k[:2] in ('W2', 'W3', 'W4')]
_g('uster', ivhb=True, abstand_red_vg=1.0, abstand_red_artikel='Art. 45 Abs. 2', dachaufbauten=1/3,
   areal_zonen=_UW + ['Z3', 'Z5'], areal_min=4000, areal_vg_plus=2, areal_laenge='frei',
   hinweis='Art. 33 lit. c: dauernd gewerblich genutzte eingeschossige Gebäude bis 4.0 m Höhe ohne Längenbeschränkung, Grenzbau oder 3.5 m Grundabstand (Mehrlängenzuschlag 1/5 ab 15 m, max. 7 m). Art. 41: Ausnützungsverschiebung im Areal max. +1/5. Art. 45: Grundabstand je weggelassenem Vollgeschoss -1.0 m (nicht unter kantonales Minimum). L2/30 nach Art. 40/41 nicht arealfähig. Art. 50: Klein- und Anbauten gesondert.')
for _k in _UW + ['L2/30']:
    if _k in _U:
        _U[_k]['mlz'] = [1/3, 12]
for _k in [k for k in _U if k.endswith('G') and k[:1] == 'W']:
    _U[_k]['gewerbe_bonus_rel'] = 0.2
for _k in ('W2/30', 'W2/30G', 'W2/40', 'W2/40G', 'W2/50G'):
    _U[_k]['areal_vg_plus'] = 0
for _k in ('W3/50', 'W3/50G', 'W3/70', 'W3/70G', 'W4/70', 'W4/70G'):
    _U[_k]['areal_fh_plus'] = 6.6
for _k in ('Z3', 'Z5'):
    _U[_k]['areal_fh_plus'] = 8.0
for _k in ('W3/50', 'W3/50G', 'W3/70', 'W3/70G', 'W4/70', 'W4/70G'):
    _U[_k]['ug_wohnen'] = 'Art. 32: keine Wohnnutzung in Untergeschossen, die mehrheitlich unter dem massgebenden Terrain liegen; Art. 47: Abgrabungen max. 1.0 m und max. halber Gebäudeumfang'
for _k in ('Z3', 'Z5'):
    _U[_k]['ug_wohnen'] = 'Art. 28: keine Wohnnutzung im Untergeschoss'
    _U[_k]['hinweis'] = _U[_k].get('hinweis', '') + ' Grenzabstand: Art. 27 verweist auf das kantonale Recht – gerechnet mit 3.5 m nach § 270 Abs. 1 PBG (ab 12 m Höhe § 270 Abs. 2).'
_U['D2']['dachaufbauten'] = 1/4

# Gossau (BZO 17.11.2025): Art. 10 Grundmasse, 12 WG, 20–22 Areal, 24/26/27a, 30, 32
_GO = G['gossau']['zonen']
_g('gossau', ivhb=True, grosser_abstand_frei='strasse', dachaufbauten=1/2, kleinbauten_bmz=0.3,
   grosser_abstand='Art. 26: ein grosser Grundabstand, Gebäudeseite frei wählbar',
   pp_regel='Art. 32: Wohnungen bis 2½ Zi 1.0 PP/Wohnung, ab 3 Zi 1.5 PP/Wohnung, EFH 1.5; Besucher 1 PP je 5 Wohnungen, min. 1 PP je Gebäude',
   areal_zonen=['W 1.7', 'WG 1.7', 'W 2.4', 'WG 2.4'], areal_bonus_abs=0.7, areal_fh_plus=3.3, areal_vg_plus=1, areal_laenge='x2',
   hinweis='Art. 24: Geschosszahl frei. Dach-/Attikageschoss-Anzahl ist in der BZO nicht festgelegt (Art. 27a erlaubt Dachaufbauten nur im ersten Dach-/Attikageschoss): 1 angenommen. Art. 22: im Areal Gebäudelänge max. doppelt, kleiner Grundabstand +1.0 m; Zone W 1.7 «Weidholz» (Grüt) ausgenommen. Art. 30: Kleinbauten BMZ +0.3 (min. 180 m3). Art. 28: bei Gestaltungsplanpflicht Grundabstand -1.5 m je 3.0 m Fassadenhöhe (min. 3.5 m). Zentrumszone Z: BZO ohne eigene Masse (kantonales Recht).')
for _k in _GO:
    _GO[_k].update(dg=1, attika=1)
for _k in ('W 1.7', 'WG 1.7'):
    _GO[_k]['areal_min'] = 4000
for _k in ('W 2.4', 'WG 2.4'):
    _GO[_k]['areal_min'] = 6000
for _k in ('WG 1.7', 'WG 2.4'):
    _GO[_k]['gewerbe_bonus_rel'] = 0.2
_GO.update({
  'KA': {'vg': 2, 'dg': 2, 'ug': 1, 'laenge': 40, 'tiefe_max': 13, 'fh': 8.1, 'fh_giebel': 14.1, 'ga_k': 5, 'gf_modus': 'baufeld', 'dachform': 'sattel', 'dachaufbauten': 1/3, 'kleinbauten_bmz': None,
         'hinweis': 'Kernzone A (Art. 4): keine BMZ; 3. Vollgeschoss (FH 11.4 m) nur ohne Dachgeschoss (Abs. 3); Satteldach ist vorzusehen (Art. 6).', 'artikel': 'Art. 4, 6'},
  'KB': {'bmz': 2.0, 'vg': 2, 'dg': 2, 'ug': 1, 'laenge': 30, 'tiefe_max': 13, 'fh': 8.1, 'fh_giebel': 14.1, 'ga_k': 5, 'dachform': 'sattel', 'dachaufbauten': 1/3, 'kleinbauten_bmz': None,
         'hinweis': 'Kernzone B (Art. 4): 3. Vollgeschoss (FH 11.4 m) nur ohne Dachgeschoss (Abs. 3); Satteldach ist vorzusehen (Art. 6).', 'artikel': 'Art. 4, 6'}})
for _k in ('KA', 'KB'):
    _GO[_k] = {a: b for a, b in _GO[_k].items() if b is not None}

# Volketswil: Text = BZO 2007 mit Änderungen 2020/2022; Fussnote 3 (genehmigt 19.3.2024) hebt nur einzelne Artikel auf – keine IVHB-Anpassung belegt
_V = G['volketswil']
_V['stand'] = 'BZO konsolidiert (Änderungen bis GV 8.12.2023, genehmigt 19.3.2024; Begriffe AZ/Vollgeschoss – noch nicht an IVHB angepasst, vor IVHB), inkl. Parkplatzverordnung'
_g('volketswil', ivhb=False, dachaufbauten=1/3, areal_bonus_rel=0.1,
   pp_regel='PP-VO Art. 4/5: Wohnen 1 PP/Wohnung, bei Wohnungen > 80 m2 1 PP je 80 m2 AF; Besucher 1 PP je 4 Wohnungen; Reduktion nach ÖV-Güteklasse B/C/D (Bewohner-PP min. 70/80/90 %, ohne Güteklasse 100 %)',
   areal_zonen=['W2/35', 'W2/45', 'W3/55', 'WG2/45', 'WG3/55', 'Z'],
   hinweis='Art. 32/33 Areal: W2/35 nur in den im Zonenplan bezeichneten Gebieten (dort Vollgeschosse nicht erhöht); Abstände arealintern bis kantonales Minimum. Art. 41: Klein-/Anbauten. W1/30 und W2/30: Länge 20 m, bis 25 m bei Gliederung (Art. 19 Abs. 3); W2/30 FH 8.1 m am Huzlenhang, W1/30 FH 5.5 m in Gutenswil.')
_VZ = _V['zonen']
for _k, _dg, _ug in (('W1/30', 1, None), ('W2/30', 1, None), ('W2/35', 1, None), ('W2/45', 2, None), ('W3/55', 2, None)):
    _VZ[_k].update(attika=1, dg=_dg)
_VZ['W1/30']['ug_wohnen'] = 'Art. 19 Abs. 2: 1 Untergeschoss zulässig'
_VZ['W2/30']['ug_wohnen'] = 'Art. 19 Abs. 2: zweites Vollgeschoss nur als Untergeschoss bei Hanglage > 10°'
_VZ['W2/35'].update(ug=1, ug_wohnen='Art. 19 Abs. 2: Untergeschoss zulässig, aber max. 1/3 für Wohn-/Arbeitszwecke')
_VZ['W2/45']['ug_wohnen'] = _VZ['W3/55']['ug_wohnen'] = 'Art. 19 Abs. 2: Untergeschoss nur, wenn ein Vollgeschoss weggelassen wird'
_VZ['WG2/45'] = {'az': .45, 'vg': 2, 'dg': 2, 'attika': 1, 'ga_k': 4.5, 'ga_g': 9, 'laenge': 28, 'fh': 8.1, 'mlz': [1/4, 20], 'mlz_max': 5, 'gewerbe': True,
  'ug_wohnen': 'Untergeschoss (1) nur gewerblich', 'hinweis': 'Art. 21: Länge 28 m (Wohnbauten), 40 m für gewerblich genutzte Bauten.', 'artikel': 'Art. 21'}
_VZ['WG3/55'] = {'az': .55, 'vg': 3, 'dg': 2, 'attika': 1, 'ga_k': 5, 'ga_g': 10, 'laenge': 35, 'fh': 11.4, 'mlz': [1/4, 18], 'mlz_max': 5, 'gewerbe': True,
  'hinweis': 'Art. 21: Länge 35 m (Wohnbauten), 50 m für gewerblich genutzte Bauten.', 'artikel': 'Art. 21'}
_VZ['Z'] = {'az': .90, 'vg': 4, 'dg': 1, 'attika': 1, 'gfz_gruen': .25, 'ga_k': 4.5, 'ga_g': 9, 'laenge': 50, 'fh': 16.0, 'tiefe_max': 28, 'mlz': [1/5, 18], 'mlz_max': 5.5,
  'ug_wohnen': 'Untergeschoss (1) nur gewerblich', 'wohnanteil_max': 2/3,
  'hinweis': 'Zentrumszone (Art. 15/16): DG oder Attika; grosser Grundabstand nur bei Bauten mit Wohnungen; mind. 1/3 gewerblich in Vollgeschossen, im unüberbauten Teil keine reine Wohnnutzung.', 'artikel': 'Art. 15–16'}
for _k, _min, _l in (('W2/35', 4000, 38), ('W2/45', 4000, 42), ('WG2/45', 4000, 42), ('W3/55', 5000, 50), ('WG3/55', 5000, 50), ('Z', 5000, 60)):
    _VZ[_k].update(areal_min=_min, areal_laenge=_l)
for _k, _vg, _fh in (('W2/45', 3, 11.0), ('WG2/45', 3, 11.4), ('W3/55', 4, 14.0), ('WG3/55', 4, 14.7), ('Z', 6, 22.5)):
    _VZ[_k].update(areal_vg=_vg, areal_fh=_fh)

# Greifensee (BZO 26.11.2025): Art. 25 Grundmasse, 26/27 Abstände, 33 WG, 41 UG, 42 PP, 46 Klein-/Anbauten
_GR = G['greifensee']['zonen']
_GR.pop('W1')
_w1 = {'uez': .20, 'vg': 1, 'dg': 1, 'fh': 4.5, 'gesamthoehe': 8.5, 'ga_g': 8, 'ga_k': 3.5, 'mlz': [1/5, 12], 'mlz_g': [1/5, 18], 'mlz_max': 5, 'laenge': 20}
_GR['W1 Ost'] = dict(_w1, hinweis='Art. 32: Summe der seitlichen Grundabstände mind. 15 m; Untergeschoss nur sichtbar bei Höhenunterschied ≥ 1.4 m. Länge max. 20 m.', artikel='Art. 25, 32')
_GR['W1 West'] = dict(_w1, hinweis='Art. 32: Flachdächer zulässig, Schrägdach max. 30°. Länge max. 20 m.', artikel='Art. 25, 32')
_g('greifensee', ivhb=True, grosser_abstand_seiten=2, abstand_red_artikel='Art. 27 Abs. 3', abstand_red_vg=1.0,
   pp_regel='Art. 42: Wohnungen/REFH 1.25 PP/Wohnung + Besucher 1 PP je 4 Wohnungen; EFH 2 PP + 1 Besucher',
   hinweis='Art. 41: Untergeschoss max. 1, ohne Wohnnutzung (nur untergeordnete Abgrabungen). Art. 46: Klein-/Anbauten zusammen bis 5 % der anrechenbaren Grundstücksfläche. Art. 33 (WG): AZ + gewerbliche Fläche (max. 1/5); überhohes EG (≥ 3.5 m Raumhöhe) FH +1.0 m; Grenzabstand für das ganze Gebäude 3.5 m ohne Mehrlängenzuschlag. QEZ (Art. 19–22): keine Neubaukapazität.')
for _k, _n, _dg in (('WG2', 'W2', 1), ('WG3', 'W3', 2), ('WG4', 'W4', 1)):
    _GR[_k] = dict(_GR[_n], dg=_dg, gewerbe=True, gewerbe_bonus_rel=0.2, ga_k=3.5, artikel='Art. 33')
    for _a in ('ga_g', 'mlz', 'mlz_g', 'mlz_max'):
        _GR[_k].pop(_a)
_GR['Z'] = {'vg': 2, 'dg': 1, 'fh': 8.5, 'ga_k': 5, 'gf_modus': 'baufeld', 'hinweis': 'Zentrumszone (Art. 23/24): keine Wohnungen im Erdgeschoss; keine Dichteziffer.', 'artikel': 'Art. 23–24'}
for _k in _GR:
    if _k != 'Z':
        _GR[_k]['ug_wohnen'] = 'Art. 41: max. 1 Untergeschoss, nicht sichtbar (nur untergeordnete Abgrabungen)'

# Schwerzenbach (BZO, vor IVHB): Art. 15 Grundmasse, 17/19 WG, 24–26 Areal, 28 Mlz, 29 Abstandsreduktion, 32/33 UG
_S = G['schwerzenbach']
_g('schwerzenbach', ivhb=True, kleinbauten_bmz=0.3, abstand_red_3m=1.0, abstand_red_artikel='Art. 29', mlz_max=6,
   hinweis='Art. 15: Zuschlag besondere Gebäude 0.3 (W1L: nicht südlich der Greifenseestrasse; dort ÜZ 15 % + 5 % für besondere Gebäude). Art. 28: Mehrlängenzuschlag gilt nicht für dauernd gewerblich genutzte EG/UG der Kern-/WG-Zonen. Art. 33: bei hohem Grundwasserstand Höhe +1.0 m, Basis-BMZ +0.2. Art. 36: Parkplätze nach Parkplatzverordnung (nicht im Text).',
   areal_zonen=['W1D', 'W2', 'W3', 'WG3', 'W4', 'WG4'], areal_vg_frei=True, areal_laenge='+10',
   areal='Art. 24–26: ab 3000 m2 (W1D, W2) bzw. 4000 m2 (W3, WG3, W4, WG4); Vollgeschosszahl frei innerhalb der Fassadenhöhe; in den 2-/3-geschossigen Zonen FH +3.0 m ab 6000 m2 (nur ohne zusätzliches UG nach Art. 32); Gesamtlänge +10 m; Zuschlag besondere Gebäude +0.1; Nutzungsverschiebung max. 1/5')
_SZ = _S['zonen']
for _k, _m in (('W1L', 1/5), ('W1D', 1/5), ('W2', 1/5), ('W3', 1/5), ('W4', 1/6)):
    _SZ[_k]['mlz'] = [_m, 18]
for _k, _a in (('W1D', 3000), ('W2', 3000), ('W3', 4000), ('W4', 4000)):
    _SZ[_k]['areal_min'] = _a
for _k in ('W1D', 'W2', 'W3'):
    _SZ[_k].update(areal_fh_plus=3.0, areal_fh_min_areal=6000)
for _k in ('W1D', 'W2', 'W3'):
    _SZ[_k]['ug_wohnen'] = 'Art. 32: Untergeschoss nur in Hanglagen'
_SZ['W1L']['hinweis'] = 'Art. 24: keine Arealüberbauung in W1L.'
_SZ['WG3'] = {'bmz': 2.5, 'vg': 3, 'dg': 1, 'laenge': 40, 'gh': 10.5, 'firsthoehe': 6, 'ga_g': 10, 'ga_k': 5, 'mlz': [1/5, 18], 'gewerbe': True, 'gewerbe_bonus_rel': 0.1, 'areal_min': 4000, 'areal_fh_plus': 3.0, 'areal_fh_min_areal': 6000,
  'ug_wohnen': 'Art. 32: Untergeschoss in Hanglagen; gewerblich auch im Flachen (sichtbar max. 1.5 m)',
  'hinweis': 'Art. 17/19: Länge im EG für dauernd betrieblich genutzte Gebäudeteile unbeschränkt; Grenzabstand 4.0 m rundum für betrieblich genutztes EG; BMZ-Zuschlag nur für dauernd betriebliche Gebäudeteile.', 'artikel': 'Art. 17, 19'}
_SZ['WG4'] = {'bmz': 3.1, 'vg': 4, 'dg': 1, 'laenge': 50, 'gh': 13.5, 'firsthoehe': 6, 'ga_g': 10, 'ga_k': 5, 'mlz': [1/6, 18], 'gewerbe': True, 'gewerbe_bonus_rel': 0.2, 'areal_min': 4000,
  'ug_wohnen': 'Art. 32: Untergeschoss in Hanglagen; gewerblich auch im Flachen (sichtbar max. 1.5 m)',
  'hinweis': 'Art. 17/19: Länge im EG für dauernd betrieblich genutzte Gebäudeteile unbeschränkt; Grenzabstand 4.0 m rundum für betrieblich genutztes EG; BMZ-Zuschlag nur für dauernd betriebliche Gebäudeteile.', 'artikel': 'Art. 17, 19'}
_SZ['KA'] = {'vg': 2, 'dg': 2, 'laenge': 24, 'tiefe_max': 14, 'gh': 7.5, 'firsthoehe': 7, 'ga_k': 4.5, 'ga_g': 10, 'mlz': [1/5, 18], 'gf_modus': 'baufeld', 'dachform': 'sattel',
  'hinweis': 'Kernzone A (Art. 7/9): Neubauten nur in den Baubereichen des Kernzonenplans; Ausnützung 35 % der massgeblichen Grundfläche (Geschossnutzfläche inkl. Erschliessung, Art. 35); kein anrechenbares UG; Hauptfirst parallel zur längeren Fassade, Ziegel; Dachaufbauten max. 10 % je Dachflächenansicht.', 'artikel': 'Art. 7, 9, 35'}
_SZ['KB'] = dict(_SZ['KA'], hinweis='Kernzone B (Art. 7/9): Neubauten nur in den Baubereichen; Ausnützung 70 % der massgeblichen Grundfläche (Geschossnutzfläche inkl. Erschliessung, Art. 35), mind. 50 % gewerblich; kein anrechenbares UG; Hauptfirst parallel zur längeren Fassade, Ziegel; Dachaufbauten max. 10 % je Dachflächenansicht.')

# Fällanden (Teilrevision 29.11.2023, genehmigt 5.4.2024): Art. 14/15 Grundmasse, 17 WG, 22–24 Areal, 25, 27, 28a, 34
_g('faellanden', ivhb=True, grosser_abstand_frei=True, abstand_red_3m=1.0, areal_laenge='frei', areal_bonus_rel=0.1, areal_vg_plus=1,
   areal_zonen=['W1', 'W2L', 'W2D', 'W3L', 'W3D', 'WG3L', 'WG3D'],
   pp_regel='Art. 34: Wohnungen/EFH 1 PP/Wohnung, bei Wohnungen > 80 m2 1 PP je 80 m2 mGF; Besucher 1 PP je 5 Wohnungen; Reduktion möglich (Abs. 2)',
   hinweis='Art. 25: ein grosser Grundabstand auf einer Gebäudeseite. Art. 26: Klein-/Anbauten zählen nicht zur BMZ. Art. 27: Grundabstand je weggelassene 3.0 m Fassadenhöhe -1.0 m (min. kantonal). Art. 28a: FH bei Flachdach mit Absturzsicherung offen: W1 5.5, W2 8.5, W3/WG3 11.5. Areal (Art. 22–24): +1 Vollgeschoss (Ortsteil Fällanden innerhalb der FH; Pfaffhausen/Benglen max. 3 VG + 2 DG oder 1 Attika), FH +3.0 m nur ab 6000 m2 (mit UG nach Art. 30 gelten die normalen FH), Nutzungsverschiebung max. 1/5. Art. 23 nennt «W3GL/W3GD», Art. 1 «WG3L/WG3D».')
_F = G['faellanden']['zonen']
for _k, _a in (('W1', 3000), ('W2L', 3000), ('W2D', 3000), ('W3L', 4000), ('W3D', 4000)):
    _F[_k]['areal_min'] = _a
_F['WG3L'] = dict(_F['W3L'], bmz=2.1, gewerbe=True, gewerbe_bmz_anrechnung=0.75, areal_min=4000, artikel='Art. 15, 17')
_F['WG3D'] = dict(_F['W3D'], bmz=2.5, gewerbe=True, gewerbe_bmz_anrechnung=0.75, areal_min=4000, artikel='Art. 15, 17')
for _k in ('WG3L', 'WG3D'):
    _F[_k].update(attika=1, hinweis='Art. 17: Gewerbeanteil max. 60 % der mGF (100 % via Gestaltungsplan); dauernd als Arbeitsplatz genutzte Räume zählen nur zu 75 % zur BMZ. Dach- oder Attikageschoss.')
for _k in ('W1', 'W2L', 'W2D', 'W3L', 'W3D'):
    _F[_k]['ug_wohnen'] = 'Art. 14/30: Untergeschoss (Hanglage) bei max. 2 Vollgeschossen'
_ka = {'dg': 2, 'ug_wohnen': 'Art. 8/30: Untergeschoss (1) nur in Hanglage', 'dachaufbauten': 1/3, 'ga_g': 6, 'ga_k': 4, 'laenge': 30, 'tiefe_max': 14, 'fh': 10.5, 'fh_giebel': 17.5, 'vg': 3, 'dachform': 'sattel'}
_F['KA'] = dict(_ka, gf_modus='baufeld', hinweis='Kernzone A (Art. 8/10): Neubauten nur in den Baubereichen I des Kernzonenplans; keine BMZ; 3 Vollgeschosse, wenn der Kernzonenplan nichts anderes festlegt; Dachaufbauten max. 1/3 (und 10 %/15 % je Dachflächenansicht), Schrägdach.', artikel='Art. 8, 10')
_F['KB'] = dict(_ka, bmz=2.5, vg=2, laenge=40, fh=7.5, fh_giebel=14.5, ga_g=7, ga_k=5, hinweis='Kernzone B (Art. 8/10): Dachaufbauten max. 1/3 (und 10 %/15 % je Dachflächenansicht), Schrägdach.', artikel='Art. 8, 10')
_F['KC'] = dict(_F['KB'], bmz=1.6)

# Mönchaltorf (BZO 2026): Art. 35 Grundmasse, 37 Mlz, 41, 48–50 Areal, 58/59 PP, 73 Grünflächenziffer
_g('moenchaltorf', ivhb=True, mlz_max=6, areal_zonen=['W2E/30', 'W2/30', 'W3/50', 'WG3/50'], areal_laenge='frei',
   pp_regel='Art. 58/59: Wohnbauten 1.0 PP/Wohnung, bei Wohnungen > 100 m2 1.0 PP je 100 m2 GF; Besucher 1.0 PP je 10 Wohnungen; Reduktion in ÖV-Güteklasse C/D',
   hinweis='Art. 37: Fassadenlängen von Gebäuden mit < 7 m Gebäudeabstand werden zusammengezählt; bei dauernd gewerblich genutztem EG in WG3/50 kann der Mehrlängenzuschlag entfallen (Art. 41). Nichtstörendes Gewerbe in W: max. 1/2 (W2E/30, W2/30) bzw. 1/3 (W3/50) der GF. Areal (Art. 48–50): Nutzungsverschiebung max. 1/5.')
_M = G['moenchaltorf']['zonen']
for _k in _M:
    _M[_k].update(mlz=[1/4, 16], gfz_gruen=0.40)
for _k, _a in (('W2E/30', 4000), ('W2/30', 4000), ('W3/50', 6000), ('WG3/50', 6000)):
    _M[_k]['areal_min'] = _a
for _k in ('W2/30', 'W3/50', 'WG3/50'):
    _M[_k]['areal_bonus_rel'] = 0.1
_M['W2/30'].update(areal_vg=3, areal_fh=9.0, areal_fh_giebel=14.0)
_M['WG3/50']['hinweis'] = 'Art. 73: Grünflächenziffer um den Gewerbeanteil reduzierbar (min. 15 %).'

# Egg (BZO 2.9.2024): Art. 19bis, 16bis (Z), 18, 20, 22, 28 (Areal), 30 Abs. 3 (Mlz), 33/34 (PP), 41 (Grünflächenziffer)
_g('egg', ivhb=True, mlz_max=6, dachaufbauten=0.4, areal_vg_plus=1, areal_fh_plus=3.3, areal_laenge='+10', areal_bonus_rel=0.1,
   areal_zonen=['W30', 'W40', 'W60', 'WG40', 'WG60'],
   pp_regel='Art. 33/34: EFH 2 PP + 1 Besucher; REFH 2 PP + 1 je 3 Wohnungen; MFH 1 PP je 80 m2 GNF, min. 1 PP/Wohnung, Besucher 1 PP je 3 Wohnungen; Reduktion nach Güteklasse B/C/D',
   hinweis='Art. 22: dauernd gewerblich genutzte eingeschossige Gebäudeteile bis FH 4.0 m: nur kleiner Grundabstand. Art. 30 Abs. 3: Mehrlängenzuschlag in WG-Zonen ohne gewerblich genutztes EG. Art. 41: Grünflächenziffer in WG reduzierbar um Gewerbeanteil (min. 15 %). Wohnzonen: Dachneigung 25–40°, Flachdach zulässig.')
_E = G['egg']['zonen']
for _k in _E:
    _E[_k].update(mlz=[1/4, 15], gfz_gruen=0.35 if _k.startswith('WG') else 0.40)
for _k, _a in (('W30', 3000), ('W40', 3000), ('WG40', 3000), ('W60', 5000), ('WG60', 5000)):
    _E[_k]['areal_min'] = _a
_E['W30']['areal_vg_plus'] = 0
_E['W30'].update(ug_wohnen='Art. 21: Untergeschoss darf bergseitig nicht freigelegt werden')
_E['Z 100'] = {'az': 1.0, 'wohnanteil_max': 0.7, 'gfz_gruen': 0.25, 'vg': 3, 'dg': 1, 'attika': 1, 'laenge': 45, 'fh': 9.5, 'fh_giebel': 15.5, 'fh_attika': 12.8, 'ga_k': 5, 'ga_g': 10, 'dachaufbauten': 0.4,
  'hinweis': 'Zentrumszone (Art. 16bis–18): Wohnen max. 70 %; keine Wohnungen im EG zur Strasse (Art. 17); Gebäudebreite EG 24 m, OG 14 m; FH +1.0 m für Brüstung (Flachdach); Dach- oder Attikageschoss.', 'artikel': 'Art. 16bis–18'}

# Maur (BZO 20.9.2022, teilweise genehmigt 26.9.2023): Art. 13, 15, 23–27 (Areal), 29, 32 (Mlz), 34, 39/40, 41 (PP)
_g('maur', ivhb=True, mlz_max=6, dachaufbauten=1/2, grosser_abstand='Art. 29: Hauptwohnseite im Sektor Südost–Südwest',
   areal_zonen=['W2/35', 'W2/45', 'W3/60', 'WG2/45', 'WG3/60'], areal_min=4000, areal_bonus_rel=0.1,
   pp_regel='Art. 41: Wohngebäude 1 PP je 80 m2 GNF, min. 1 PP/Wohneinheit (überdacht); Besucher 1 PP je 4 Wohneinheiten; Reduktion ÖV-Güteklasse B/C (Bewohner min. 80 %)',
   hinweis='Areal (Art. 23–27): ausser K und W1; Fachgutachten nötig; Nutzungsverschiebung ±10 %; keine VG-/FH-/Längenerhöhung. Art. 34: W1 ohne anrechenbares UG AZ 30 %. Dachaufbauten Art. 39 Abs. 4, Attika-Rückversetzung Art. 40.')
_MA = G['maur']['zonen']
for _k in _MA:
    _MA[_k]['mlz'] = [1/3, 18]
_MA['WG2/45'] = {'az': .45, 'gfz_gruen': .40, 'vg': 2, 'dg': 2, 'ug': 1, 'laenge': 45, 'fh': 8.1, 'ga_g': 8, 'ga_k': 4, 'gewerbe': True, 'mlz': [1/3, 18], 'artikel': 'Art. 15'}
_MA['WG3/60'] = {'az': .60, 'gfz_gruen': .40, 'vg': 3, 'dg': 2, 'ug': 1, 'laenge': 45, 'fh': 11.4, 'ga_g': 10, 'ga_k': 6, 'gewerbe': True, 'mlz': [1/3, 18], 'artikel': 'Art. 15'}
_MA['K'] = {'vg': 3, 'dg': 1, 'laenge': 30, 'fh': 9.5, 'fh_giebel': 14.5, 'ga_g': 6, 'ga_k': 4, 'gf_modus': 'baufeld', 'ug_wohnen': 'Art. 7: Untergeschoss 1',
  'hinweis': 'Kernzone (Art. 7): keine AZ; im Ortsbildschutzperimeter Neubauten aus ortsbaulicher Analyse; Kernzone Weiler (KW) nicht in Kraft.', 'artikel': 'Art. 7'}
_MA['K'] = {a: b for a, b in _MA['K'].items() if b is not None}

# Wetzikon: Parlament 10.11.2025, Referendumsfrist 14.1.2026 ungenutzt, kantonale Genehmigung offen (Stadtratsprotokoll 19.1.2026)
_W = G['wetzikon']
_W['stand'] = 'Teilrevision BZO zur IVHB: vom Parlament am 10.11.2025 festgesetzt, Referendumsfrist am 14.1.2026 ungenutzt abgelaufen; kantonale Genehmigung ausstehend (bis zur Inkraftsetzung gilt die BZO vom 3.10.2022). Zahlen aus dem Entwurf 16.1.2025, laut Synopse identisch mit der BZO 3.10.2022'
_g('wetzikon', ivhb=True, dachaufbauten=1/2, grosser_abstand='Art. 40: stärker südlich gerichtete Hauptwohnseite',
   areal_zonen=['W1.3 A', 'W1.3 B', 'W1.6', 'W2.4', 'WG2.4', 'WG2.9', 'W2.8', 'WG3.3', 'ZA', 'ZB'], areal_bonus_rel=0.1, areal_laenge='frei',
   hinweis='Art. 8 Abs. 2: Aufteilung auf Dach/Attika/UG/Vollgeschosse frei innerhalb der Fassadenhöhen. Art. 10 Abs. 2: geschlossene Bauweise Gesamtlänge bis +10 m (nicht W1.3 A/B). Art. 8 Abs. 3: dauernd gewerblich genutzte Gebäudeteile mit giebelseitiger FH ≤ 5.0 m: nur kleiner Grenzabstand. Art. 33 Areal: Bonus +10 % nur bei max. 50 % fossiler Energie, Heizwärmebedarf ≤ 90 %, Rad-/Fusswegnetz (+5 % bei ≤ 70 % und ohne fossil); Antrag bezeichnet diese Bedingungen als überholt. Art. 44 Abs. 2 wurde auf Wunsch des Kantons gestrichen; Festsetzungsfassung 24.4.2025 nicht gesehen.')
_WZ = _W['zonen']
for _k in _WZ:
    _WZ[_k]['kleinbauten_bmz'] = 0.2 if _k in ('W1.3 A', 'W1.3 B') else 0.3
for _k, _a in (('W1.3 A', 3000), ('W1.3 B', 3000), ('W1.6', 3000)):
    _WZ[_k]['areal_min'] = _a
for _k in ('W2.4', 'WG2.4', 'WG2.9', 'W2.8', 'WG3.3'):
    _WZ[_k]['areal_min'] = 6000
for _k in ('W2.4', 'W2.8', 'WG2.9', 'WG3.3'):
    _WZ[_k]['areal_fh_plus'] = 3.0
for _k in ('WG2.4', 'WG2.9', 'WG3.3'):
    _WZ[_k]['eg_bonus_bmz'] = 0.2
_WZ['WG3.3']['hinweis'] = 'Bahnhofstrasse (ZA/WG3.3): traufseitige FH Areal +4.5 m bei EG ≥ 4.0 m lichter Höhe. Überhohes EG (lichte Höhe ≥ 4.0 m): BMZ +0.2 (WG2.4, WG2.9, WG3.3).'
_WZ['ZA'] = {'fh': 17.5, 'fh_giebel': 24.5, 'fh_flach': 21.5, 'ga_k': 5, 'gf_modus': 'baufeld', 'kleinbauten_bmz': 0.3, 'areal_min': 6000,
  'hinweis': 'Zentrumszone A (Art. 15/17): keine BMZ, keine Längenbeschränkung im Text; geschlossene Bauweise zulässig; Nutzweise: EG-Streifen gewerblich. Grenzabstand allseitig 5.0 m.', 'artikel': 'Art. 15, 17'}
_WZ['ZB'] = {'bmz': 3.5, 'fh': 13.5, 'fh_giebel': 20.5, 'fh_flach': 17.5, 'ga_k': 5, 'kleinbauten_bmz': 0.3, 'areal_min': 6000, 'areal_fh_plus': 3.0,
  'hinweis': 'Zentrumszone B (Art. 15/17): geschlossene Bauweise zulässig; Nutzweise: EG-Streifen gewerblich. Grenzabstand allseitig 5.0 m.', 'artikel': 'Art. 15, 17'}

# Grüningen (BZO 14.6.2022): Art. 19 (K2), 33, 35, 36 (Areal), 41 (PP)
_g('grueningen', ivhb=True, grosser_abstand_frei=['S', 'W'], mindest_az_anteil=0.8, dachaufbauten=1/3, areal_zonen=['W1/25', 'W2/50', 'W3/65'], areal_min=3000, areal_bonus_rel=0.1, areal_laenge='+10',
   pp_regel='Art. 41: 1 PP je 80 m2 mGF je Wohneinheit, EFH min. 2; Besucher +10 % bei MFH, min. 1',
   hinweis='Art. 33 Abs. 7: mind. 80 % der zulässigen Ausnützung realisieren. Abs. 3: Anbauten (§ 2a ABV) zählen nur zur Hälfte zur Gebäudelänge; Abs. 4: Mehrlängenzuschlag 1/4 nur bei Unterschreitung des Gebäudeabstands per Nachbarvereinbarung. Art. 35: Dachaufbauten nur bei Giebeldächern ≥ 25°, Quergiebel ≤ 1/2 Fassadenlänge. Art. 36 Areal: Abstände zu Nachbarn zonengemäss; +1/10 weiterer Bonus für ökologische Projekte (§ 10a EnerG +10 % besser). K1/Weiler: keine Neubauten (Art. 11/29). Art. 45: Gewerbe-Erleichterung.')
_GN = G['grueningen']['zonen']
for _k in _GN:
    _GN[_k]['attika'] = 0
_GN['W2/50']['hinweis'] = _GN['W3/65']['hinweis'] = 'Art. 33: Tabelle nennt anrechenbares UG nur für W1/25.'
_GN['K2/65'] = {'az': .65, 'vg': 2, 'dg': 2, 'laenge': 40, 'ga_k': 3.5, 'ga_g': 7.0, 'fh': 7.5, 'dachform': 'sattel',
  'hinweis': 'Kernzone K2 Stedtli/Binzikon (Art. 19): grosser Abstand wahlweise Süd- oder Westseite; FH giebelseitig + Mass aus 45°, max. +6 m; Satteldach 30–50°; Dachaufbauten max. 1/3 (Art. 22 Abs. 4); Länge 40 m (geschlossene Bauweise).', 'artikel': 'Art. 19, 22'}
_GN['K2/50'] = dict(_GN['K2/65'], az=.50, dg=1, laenge=30, hinweis='Kernzone K2 Itzikon/Büel (Art. 19): grosser Abstand wahlweise Süd- oder Westseite; FH giebelseitig + Mass aus 45°, max. +6 m; Satteldach 30–50°; Dachaufbauten max. 1/3 (Art. 22 Abs. 4); Länge 30 m.')

# Pfäffikon (BZO 16.9.2024): Art. 24 (Z), 26, 27, 28, 30, 8/11 (K)
_g('pfaeffikon', ivhb=True, dachaufbauten=1/3, areal_zonen=[],
   areal='Die BZO enthält keine Arealüberbauungs-Bestimmungen; ob § 69 PBG unmittelbar gilt, ist nicht belegt',
   hinweis='Art. 28: Wohnen min. 66 % der realisierten Baumasse in den Wohnzonen; BMZ +0.1 (W1.25–W2.2) bzw. +0.2 (W2.7) für verglaste Balkone; Abs. 3: BMZ +1/10 bei Raumhöhen > 2.40 m in Gewerbe-EG an Kempttalstrasse/Hochstrasse. Parkplätze: Parkplatz-Verordnung (nicht im Text).')
_P = G['pfaeffikon']['zonen']
for _k in _P:
    _P[_k]['wohnanteil_min'] = 0.66
_P['Z3.5'] = {'bmz': 3.5, 'fh': 12, 'gesamthoehe': 15, 'ga_k': 3.5, 'ga_g': 3.5, 'wohnanteil_min': None,
  'hinweis': 'Zentrumszone (Art. 24–26): BMZ inkl. Klein-/Anbauten; Geschosszahl frei; verglaste Balkone BMZ +0.3; geschlossene Bauweise zulässig; Dachaufbauten max. 1/3 (Art. 26).', 'artikel': 'Art. 24–26'}
_P['Z4.0'] = {'bmz': 4.0, 'fh': 14.5, 'gesamthoehe': 18, 'ga_k': 5, 'ga_g': 10,
  'hinweis': 'Zentrumszone (Art. 24–26): BMZ inkl. Klein-/Anbauten; Geschosszahl frei; verglaste Balkone BMZ +0.3; geschlossene Bauweise nur beim Anbau an ein Nachbargebäude; Dachaufbauten max. 1/3 (Art. 26).', 'artikel': 'Art. 24–26'}
_P['Z3.5'].pop('wohnanteil_min')
_P['K'] = {'vg': 2, 'dg': 2, 'laenge': 50, 'fh': 7.5, 'ga_k': 3.5, 'gf_modus': 'baufeld', 'dachform': 'sattel', 'ug_wohnen': 'Art. 4: Untergeschoss 1',
  'hinweis': 'Kernzone (Art. 4/8/11): im Gebiet Dorf Pfäffikon laut Detailplan 3 VG + 2 DG mit FH 10.5 m; Dachaufbauten 1/3 (1/4 in den Ortsbildern Pfäffikon/Hermatswil). Kernzone Weiler: keine Neubauten (Art. 22).', 'artikel': 'Art. 4, 8, 11'}

# Seegräben (BZO 1.7.1997, nachgeführt bis 7.12.2017, vor IVHB): Art. 28 Grundmasse, 29/45 besondere Gebäude, 31 WG, 32 Dach, 39–41 Areal, 42 Mlz, 48/49 PP
G['seegraeben'] = {'name': 'Seegräben', 'stand': 'BZO vom 1.7.1997, nachgeführt bis 7.12.2017 (vor IVHB: Gebäudehöhe/Firsthöhe)', 'quelle': 'https://seegraeben.ch/_doc/2544823', 'artikel': 'Art. 28',
  'ivhb': False, 'kleinbauten_bmz': 0.3, 'mlz': [1/3, 16], 'mlz_max': 5, 'dachaufbauten': 1/3,
  'areal_zonen': ['W 1.4', 'W 1.8', 'WG 3.0'], 'areal_min': 3000, 'areal_bonus_rel': 0.1, 'areal_laenge': 'frei',
  'areal': 'Art. 39–41: ab 3000 m2 Bauzonenfläche; BMZ +1/10 (auch für besondere Gebäude); Länge frei; arealintern kantonale Mindestabstände (§ 270 Abs. 3 PBG), gegen Nachbarn zonengemäss; WG 3.0 nur im Gebiet Aathal',
  'pp_regel': 'Art. 48/49: EFH 2 PP; Wohngebäude bis 4 Zi 1 PP/Wohnung, ab 4 Zi 1.5 PP/Wohnung; ab 5 PP ein Besucherplatz je 5 PP',
  'hinweis': 'Art. 28: Aufteilung der Nutzung auf Dach-/Unter-/Vollgeschosse frei innerhalb des Volumens. Art. 29: höchstens die Hälfte der BMZ für besondere Gebäude darf dem Hauptgebäude zugeschlagen werden, wenn die Pflichtparkplätze im Hauptgebäude liegen. Art. 32: geneigte Dächer min. 25°. Art. 45: besondere Gebäude Grenzabstand 3.5 m. Firsthöhe der Wohnzonen: nur nach § 281 PBG (nicht in der BZO-Tabelle). Kern-, Quartiererhaltungs- und Industriezonen nicht erfasst.',
  'zonen': {
    'W 1.4': {'bmz': 1.4, 'gh': 4.5, 'laenge': 25, 'ga_k': 5, 'areal_min': 3000, 'artikel': 'Art. 28'},
    'W 1.8': {'bmz': 1.8, 'gh': 7.5, 'laenge': 40, 'ga_k': 5, 'areal_min': 3000, 'hinweis': 'Gebiet Chnebler: Firsthöhe max. 4 m.', 'artikel': 'Art. 28'},
    'WG 3.0': {'bmz': 3.0, 'gh': 17.5, 'gesamthoehe': 17.5, 'laenge': 40, 'ga_k': 5, 'gewerbe': True, 'wohnanteil_max': 0.6, 'areal_min': 3000,
               'hinweis': 'Art. 31: BMZ gilt für Hauptgebäude + besondere Gebäude; Wohnen max. 60 % des oberirdisch umbauten Raums; mässig störende Betriebe, keine verkehrsintensiven Einrichtungen; Gebiet Aathal: Gebäude-/Gesamthöhe 21.5 m.', 'artikel': 'Art. 28, 31'}}}

# Kernzonen (nur Werte aus dem BZO-Text; Kernzonenpläne/Detailpläne gehen vor)
_KV = 'Neubauten nur nach Kernzonen-Detailplan; rot/blau/grau bezeichnete Bauten nur mit Erhalt von Lage/Profil/Dach (Art. 9). '
G['volketswil']['zonen']['KI'] = {'vg': 2, 'dg': 2, 'ug': 1, 'attika': 0, 'fh': 7.5, 'laenge': 28, 'tiefe_max': 14, 'ga_k': 3.5, 'gfz_gruen': 0.20, 'gf_modus': 'baufeld', 'dachform': 'sattel',
  'dachaufbauten': 1/3, 'mlz': [1/4, 16], 'mlz_max': 5, 'ug_wohnen': 'Art. 5 Abs. 2: anrechenbares Untergeschoss nur gewerblich',
  'hinweis': 'Kernzone I (Art. 4–10; Neubau-Grundmasse Art. 9 Abs. 6): keine Ausnützungsziffer. ' + _KV + 'Keine eingeschossigen Hauptgebäude, Kniestock 2. VG min. 2.0 m (Abs. 7); Sattel- und Tonziegeldach (Art. 5 Abs. 7, Art. 10 Abs. 4); geschlossene Bauweise möglich, dann gliedern (Art. 5 Abs. 3); Bauen an die Strassengrenze nur wenn es das Orts-/Strassenbild verbessert (Art. 5 Abs. 4, Bewilligungsfrage, daher kein Vorzonenmass erfasst); Hegnau: Hauptbauten auf die Baubegrenzungs-/Baulinien (Abs. 8); Länge/Bautiefe 28 m/14 m, Grünflächenziffer 20 % (Art. 35 Abs. 4 vorbehalten). Terrain max. ±1.0 m.', 'artikel': 'Art. 4–10'}
G['volketswil']['zonen']['KII'] = {'az': 0.50, 'az_plz': {'8604': 0.60}, 'vg': 2, 'dg': 2, 'ug': 1, 'attika': 0, 'fh': 7.5, 'laenge': 32, 'tiefe_max': 14, 'ga_k': 3.5, 'ga_g': 7, 'gfz_gruen': 0.30, 'dachform': 'sattel',
  'dachaufbauten': 1/3, 'mlz': [1/4, 22], 'mlz_max': 5, 'ug_wohnen': 'Art. 5 Abs. 2: anrechenbares Untergeschoss nur gewerblich',
  'hinweis': 'Kernzone II (Art. 4–5, 11–14; Neubau-Grundmasse Art. 12): AZ 60 % in Volketswil und Hegnau (PLZ 8604), 50 % in Gutenswil (PLZ 8605); das Tool wählt nach der PLZ der gesuchten Adresse, ohne PLZ vorsichtig 50 %. Grosser Grundabstand (7 m) nur für die am meisten nach Südost–Südwest gerichtete Hauptwohnseite, sonst 3.5 m. Strassenabstand §§ 265/272 PBG, Näherbauen nur wenn Orts-/Strassenbild verbessert (Art. 5 Abs. 4). Terrain max. 1.2 m verändert. Länge 32 m, bei geschlossener Bauweise gliedern (Art. 5 Abs. 3). Q (Quartiererhaltungszone) nicht erfasst: Art. 14bis verweist auf W2/35, W2/45, W3/55.', 'artikel': 'Art. 4–5, 11–14'}
_GR['K I'] = {'vg': 2, 'dg': 2, 'ug': 1, 'fh': 7.0, 'laenge': 30, 'tiefe_max': 14, 'ga_k': 3.5, 'gf_modus': 'baufeld', 'dachform': 'sattel',
  'hinweis': 'Kernzone I Städtli (Art. 3–9; Neubau-Grundmasse Art. 5): keine Ausnützungsziffer. Schwarz umrandete Bauten nur im bisherigen Profil (Art. 4); Satteldach 35–45°, Tonziegel; Dachaufbauten nur klein (Frontfläche begrenzt), keine Dachflächenfenster/-einschnitte (Art. 7); Balkone nur traufseitig (Art. 8). Abstände §§ 265/267 PBG dürfen bei Verkehrssicherheit/Einordnung unterschritten werden (Art. 5 Abs. 2, Bewilligungsfrage). Klein-/Anbauten Flachdach max. 3.0 m (Art. 46). Kernzonenplan beachten.', 'artikel': 'Art. 3–9, 46'}
_GR['K II'] = {'az': 0.55, 'vg': 2, 'dg': 2, 'ug': 1, 'fh': 7.0, 'gesamthoehe': 13.5, 'laenge': 30, 'tiefe_max': 18, 'ga_k': 3.5, 'ga_g': 6, 'mlz': [1/5, 12], 'mlz_g': [1/5, 18], 'dachform': 'sattel', 'dachaufbauten': 1/4,
  'hinweis': 'Kernzone II (Art. 10–18; Neubau-Grundmasse Art. 12): Satteldach 35–40°, Tonziegel; Dachaufbauten nur im 1. Dachgeschoss, max. ¼ der Fassadenlänge (Art. 16). Schwarz umrandete Bauten nur im bisherigen Profil (Art. 11). Abstände §§ 265/267 PBG dürfen bei Verkehrssicherheit/Einordnung unterschritten werden (Art. 12 Abs. 2, Bewilligungsfrage). Kernzonenplan beachten.', 'artikel': 'Art. 10–18'}
for _k in ('K I', 'K II'):
    _GR[_k]['ug_wohnen'] = 'Art. 41: max. 1 Untergeschoss, nicht sichtbar (nur untergeordnete Abgrabungen)'
_E_K = {'az': 0.65, 'vg': 2, 'dg': 2, 'fh': 8.1, 'fh_giebel': 15.1, 'laenge': 40, 'tiefe_max': 16, 'ga_k': 5, 'ga_g': 8, 'gfz_gruen': 0.25, 'dachform': 'sattel', 'dachaufbauten': 0.4}
G['egg']['zonen']['K I'] = dict(_E_K, mlz=[1/4, 15], mlz_max=6,
  hinweis='Kernzone I (Art. 4–13; Neubau Art. 11): Um-/Ersatzbauten nur unter Beibehaltung von Grundfläche, Kubatur, Fassade und Dach (Art. 10); AZ 65 % gilt für Neu- und Ersatzbauten auf demselben Grundstück. Schrägdach 30–43° (Art. 6), Dachaufbauten max. 2/5 der Fassadenlänge, nur 1. Dachgeschoss. Bauen bis Strassengrenze nur bei besserer Ortsbildeinordnung (Art. 5 Abs. 2, daher kein Vorzonenmass). Kein Freilegen von Untergeschossen (Art. 7). Auslegung: Art. 11 verweist auf den Mehrlängenzuschlag (Art. 30 Abs. 3), dieser nennt aber nur Wohnzonen und K II – mit Bauamt klären. K I Usser-Vollikon (Art. 15bis ff.): Neubauten nach K II, Dachaufbauten max. 1/3 und 10 %/15 % der Dachflächenansicht (Art. 15bis).', artikel='Art. 4–13, 30, 41')
G['egg']['zonen']['K II'] = dict(_E_K, mlz=[1/4, 15], mlz_max=6,
  hinweis='Kernzone II (Art. 4–9, 14–15; Neubau Art. 15): Um-/Ersatzbauten unter Beibehaltung von Grundfläche und Gliederung (Art. 14); AZ 65 % auch für Ersatzbauten. Mehrlängenzuschlag Art. 30 Abs. 3 (¼ der Mehrlänge ab 15 m, max. 6 m). Schrägdach 30–43°, Dachaufbauten max. 2/5, nur 1. Dachgeschoss (Art. 6). Bauen bis Strassengrenze nur bei besserer Ortsbildeinordnung (Art. 5 Abs. 2).', artikel='Art. 4–9, 14–15, 30, 41')
_WK = {'ga_k': 5, 'dachaufbauten': 1/3, 'vorzone': 3.5}
_WKH = 'Art. 24: Strassenabstand 3.5 m, Bauen bis zur Strassengrenze nur bei besonders guter Gesamtwirkung (Bewilligungsfrage). Geschlossene Bauweise zulässig (Art. 24 Abs. 1). Aufteilung Dach-/Unter-/Vollgeschosse frei innerhalb der Fassadenhöhen (Art. 22 Abs. 2). Satteldach vorgesehen, andere Formen nur bei Rechtfertigung (Art. 25); Dachaufbauten nur im 1. Dachgeschoss, max. 1/3. Kernzonenplan (Art. 20/21): speziell bezeichnete Gebäude nur im bisherigen Profil, punkt-gerasterte Flächen ohne neue Hauptgebäude (Art. 24 Abs. 3). Werte aus dem Entwurf (Rechtsstand Gemeinde prüfen). '
_WZ['KA'] = dict(_WK, fh=13.5, fh_giebel=20.5, laenge=50, gf_modus='baufeld',
  hinweis='Kernzone A (Art. 22): keine Baumassenziffer – Baufeld × Geschosse. ' + _WKH + 'Art. 23 Abs. 2: Erdgeschoss an Bahnhof-/Zürcher-/Rapperswilerstrasse und anrechenbare UG nur gewerblich.', artikel='Art. 19–25')
_WZ['KB'] = dict(_WK, bmz=3.5, fh=10.5, fh_giebel=17.5, laenge=40, kleinbauten_bmz=0.3,
  hinweis='Kernzone B (Art. 22): BMZ 3.5 Hauptgebäude + 0.3 Klein-/Anbauten. ' + _WKH + 'Art. 23 Abs. 2: EG an Bahnhof-/Zürcher-/Rapperswilerstrasse und anrechenbare UG nur gewerblich.', artikel='Art. 19–25')
_WZ['KC'] = dict(_WK, bmz=1.6, fh=7.5, fh_giebel=13.5, laenge=30, kleinbauten_bmz=0.2,
  hinweis='Kernzone C (Art. 22): BMZ 1.6 Hauptgebäude + 0.2 Klein-/Anbauten. ' + _WKH.rstrip(), artikel='Art. 19–25')
_SK = {'gh': 7.5, 'vg': 2, 'dg': 2, 'ug': 1, 'laenge': 30, 'tiefe_max': 12, 'gf_modus': 'baufeld', 'dachform': 'sattel'}
_SKH = 'Kernzone Seegräben (Art. 3–23, Grundmasse Art. 5; vor IVHB: Gebäudehöhe, Firsthöhe nur nach § 281 PBG): keine Ausnützungs-/Baumassenziffer. Um-/Ersatzbauten im bisherigen Profil (Art. 4) oder Neubau nach Art. 5. '
_sg = G['seegraeben']['zonen']
_sg['K I'] = dict(_SK, dachaufbauten=1/5, hinweis=_SKH + 'K I Seegräben Dorf: Grenzabstand «--», massgebend ist die Mantellinie des Kernzonenplans; Neubauten nur innerhalb der Mantellinie, eine Fassade im strassenseitigen Mantellinienbereich (Art. 14 Abs. 3). Satteldach 35–45°, Dachaufbauten nur in besonderen Fällen max. 1/5 (Art. 17).', artikel='Art. 3–6, 14–19')
_sg['K II'] = dict(_SK, ga_k=3.5, dachaufbauten=1/5, hinweis=_SKH + 'K II Ottenhausen: Entlang der Usterstrasse Hauptfirst/-fassade parallel zur Strasse; Bauen an die Strassengrenze nur ohne Beeinträchtigung von Ortsbild/Verkehr (Art. 14a, Bewilligungsfrage). Satteldach 35–45°, Dachaufbauten max. 1/5 (Art. 17).', artikel='Art. 3–6, 14a–19')
_sg['K III'] = dict(_SK, ga_k=3.5, dachaufbauten=1/4, hinweis=_SKH + 'K III Sack, Aretshalden, Ober-Aathal: Gebäudeabstand südlich/nördlich min. 10 m (nicht in Ober-Aathal). Satteldach 30–45°, Dachaufbauten max. 1/4 (Art. 20/21).', artikel='Art. 3–6, 20–21')
_sg['K IV'] = {'gh': 10.5, 'vg': 3, 'dg': 1, 'ug': 1, 'laenge': 40, 'tiefe_max': 12, 'ga_k': 3.5, 'gf_modus': 'baufeld', 'dachform': 'sattel',
  'hinweis': _SKH + 'K IV Unter-Aathal: 3 VG, 1 DG, GH 10.5 m, Länge 40 m (Fussnote 1: für reine Industrie-/Gewerbebauten südlich der Zürichstrasse gelten die Masse der IG 5.0). Satteldach/Quergiebel 30–40°, Dachaufbauten nur Giebellukarnen (Art. 22/23).', 'artikel': 'Art. 3–6, 22–23'}

# Rechtsstand (§§ 234 f. PBG): 'in_kraft' | 'festgesetzt' (nicht genehmigt: wirkt nur einschränkend) | 'teilweise' (Teile nicht genehmigt) | 'pruefen' (Stand nicht belegt)
for _k, _r in {'uster': 'festgesetzt', 'gossau': 'in_kraft', 'volketswil': 'in_kraft', 'greifensee': 'in_kraft', 'schwerzenbach': 'teilweise',
               'faellanden': 'in_kraft', 'moenchaltorf': 'in_kraft', 'egg': 'in_kraft', 'maur': 'teilweise', 'wetzikon': 'festgesetzt',
               'grueningen': 'in_kraft', 'pfaeffikon': 'teilweise', 'seegraeben': 'in_kraft'}.items():
    G[_k]['rechtsstand'] = _r

# Entscheid Dominik 19.12.2026: Uster und Wetzikon rechnen mit der geltenden BZO (Zonen-Session, content/zonen/bzo/198.json bzw. 121.json);
# die hier erfassten Werte der festgesetzten Revisionen stehen in L (-> assets/data/bzo-laufend.json); das Werkzeug nimmt je Regel den strengeren Wert (§§ 234 f. PBG).
# Ist eine Revision genehmigt: L[k] nach G[k] verschieben (rechtsstand 'in_kraft') und aus L streichen.
# Schwerzenbach: teilweise geltende Revision 2026 in content/zonen/bzo/197.json (Zonen-Session), Gemeindefelder dort aus dem Text.
L = {k: G.pop(k) for k in ('uster', 'wetzikon')}
L['uster'].update(bfs=198, verfahren='Teilrevision Nutzungsplanung, festgesetzt 13.4.2026, Genehmigung ausstehend')
L['wetzikon'].update(bfs=121, verfahren='Teilrevision BZO zur IVHB, festgesetzt 10.11.2025, Genehmigung ausstehend')
SCHWERZENBACH_ALT = G.pop('schwerzenbach')

if __name__ == '__main__':
    json.dump(L, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bzo-laufend.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump(L, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'data', 'bzo-laufend.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bzo.json')
    json.dump(G, open(out, 'w'), ensure_ascii=False, indent=1)
    if '--web' in sys.argv:   # nur zum Testen ohne Zonen-Generator; sonst erzeugt tools/zonen_bzo_bauen.py assets/data/bzo.json (160 Gemeinden)
        web = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'data', 'bzo.json')
        json.dump(G, open(web, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(G), 'Gemeinden,', sum(len(g['zonen']) for g in G.values()), 'Wohnzonen')
