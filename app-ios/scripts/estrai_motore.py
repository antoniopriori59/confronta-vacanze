# Prende da index.html del sito i dati e le regole di calcolo (mete, prezzi, link ai tour operator)
# e li scrive in www/motore.js: l'app usa le stesse regole del sito, senza copiarle a mano.
import pathlib, re, sys
root = pathlib.Path(__file__).resolve().parents[2]
# dal 17/12/2026 le regole stanno in js/motore.js (prima erano dentro index.html)
s = (root / 'js' / 'motore.js').read_text(encoding='utf-8')
def tra(a, b):
    i = s.index(a); j = s.index(b, i)
    return s[i:j]
parti = [
    tra('const MESI=', 'function fillMeta('),
    tra('const BB=', '\nconst pa='),
]
js = '\n'.join(parti)
# l'app non usa il DOM del sito: niente $ legato alla pagina
js = re.sub(r"const VSEL=.*?\n", '', js)
js = js.replace('let META=', 'var META=').replace('let PREZZI=', 'var PREZZI=').replace('let CAL=', 'var CAL=').replace('let CALM=', 'var CALM=').replace('let RIL=', 'var RIL=')
out = '/* Generato da scripts/estrai_motore.py a partire da index.html del sito: non modificare a mano. */\n' + js + '\n'
dest = root / 'app-ios' / 'www' / 'motore.js'
dest.write_text(out, encoding='utf-8')
print('motore.js:', len(out), 'caratteri')
