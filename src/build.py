"""Construye Atlas_de_campo.html a partir de la versión original + capa v3."""
import json, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'original.html'
DATA = pathlib.Path(sys.argv[1])
OUT = ROOT / 'Atlas_de_campo.html'

html = SRC.read_text(encoding='utf-8')
css = (ROOT / 'src' / 'v3.css').read_text(encoding='utf-8')
js = (ROOT / 'src' / 'v3.js').read_text(encoding='utf-8') + (ROOT / 'src' / 'v3_salidas.js').read_text(encoding='utf-8')
data = DATA.read_text(encoding='utf-8').replace('</', '<\\/')
js = js.replace('__DATA3__', data)

def sub(old, new, count=1):
    global html
    assert html.count(old) >= 1, old[:60]
    html = html.replace(old, new, count)

sub('<button data-act="notes">Guion</button>', '')
sub('</style></head>', '</style><style id="v3css">' + css + '</style></head>')
tail = 'go(0);\n</script></body></html>'
assert html.endswith(tail) or tail in html
i = html.rfind('go(0);')
html = html[:i] + js + '\n' + html[i:]
OUT.write_text(html, encoding='utf-8')
print('ok', OUT, round(len(html) / 1e6, 1), 'MB')
