"""Builds index.html: mindverse.html with the CSS and scripts inlined into one file (what GitHub Pages serves)."""
import re
src = open('mindverse.html', encoding='utf-8').read()
css = open('css/styles.css', encoding='utf-8').read()
src = src.replace('<link rel="stylesheet" href="css/styles.css">', '<style>\n' + css + '\n</style>')
def inline(m):
    js = open(m.group(1), encoding='utf-8').read().replace('</script', '<\\/script')
    return '<script>\n' + js + '\n</script>'
src = re.sub(r'<script src="(js/[^"]+)" charset="utf-8"></script>', inline, src)
if '[hidden]{display:none!important}' not in src:
    src = src.replace('<title>', '<style>html{color-scheme:dark}body{margin:0}[hidden]{display:none!important}</style>\n<title>', 1)
head = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
if not src.lstrip().lower().startswith('<!doctype'):
    src = head + src
    if not src.rstrip().endswith('</html>'):
        src = src.rstrip() + '\n</body>\n</html>\n'
open('index.html', 'w', encoding='utf-8').write(src)
print('index.html', len(src), 'bytes')
