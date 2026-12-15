import html
import re

PAGES = {
    'index.html': 'https://mmgaber.github.io/',
    'about.html': 'https://mmgaber.github.io/about.html',
    'research.html': 'https://mmgaber.github.io/research.html',
    'awards.html': 'https://mmgaber.github.io/awards.html',
    'teaching.html': 'https://mmgaber.github.io/teaching.html',
    'contact.html': 'https://mmgaber.github.io/contact.html',
}
IMAGE = 'https://mmgaber.github.io/assets/og-image.jpg'
ALT = 'Mohamed Medhat Gaber, Professor of Data Analytics and Artificial Intelligence'

for path, url in PAGES.items():
    with open(path, encoding='utf-8') as f:
        s = f.read()
    assert 'og:title' not in s, path
    title = html.unescape(re.search(r'<title>([^<]+)</title>', s).group(1))
    m = re.search(r'<meta\s+name="description"\s+content="([^"]*)"\s+/>', s)
    assert m, path
    desc = html.unescape(m.group(1))
    t = html.escape(title, quote=True)
    d = html.escape(desc, quote=True)
    a = html.escape(ALT, quote=True)
    block = (
        '\n'
        '    <meta property="og:type" content="website" />\n'
        '    <meta property="og:site_name" content="Mohamed Medhat Gaber" />\n'
        f'    <meta property="og:title" content="{t}" />\n'
        f'    <meta property="og:description" content="{d}" />\n'
        f'    <meta property="og:url" content="{url}" />\n'
        f'    <meta property="og:image" content="{IMAGE}" />\n'
        '    <meta property="og:image:width" content="1200" />\n'
        '    <meta property="og:image:height" content="630" />\n'
        f'    <meta property="og:image:alt" content="{a}" />\n'
        '    <meta name="twitter:card" content="summary_large_image" />\n'
        f'    <meta name="twitter:title" content="{t}" />\n'
        f'    <meta name="twitter:description" content="{d}" />\n'
        f'    <meta name="twitter:image" content="{IMAGE}" />\n'
        f'    <meta name="twitter:image:alt" content="{a}" />'
    )
    s2 = s[:m.end()] + block + s[m.end():]
    with open(path, 'w', encoding='utf-8') as f:
        f.write(s2)
    print(path, 'ok')
