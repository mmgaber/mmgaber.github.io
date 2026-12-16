import pathlib
import sys


def patch(path, pairs):
    p = pathlib.Path(path)
    text = p.read_text(encoding="utf-8")
    for old, new in pairs:
        if old not in text:
            sys.exit("Missing pattern in %s: %r" % (path, old[:70]))
        text = text.replace(old, new, 1)
    p.write_text(text, encoding="utf-8")
    print("Patched", path)


pages = ["index.html", "about.html", "research.html", "awards.html", "teaching.html", "contact.html"]

for page in pages:
    patch(page, [
        ('  <body>\n    <header class="site-header">', '  <body>\n    <a class="skip-link" href="#main-content">Skip to content</a>\n    <header class="site-header">'),
        ('    <main>', '    <main id="main-content">'),
        ('          <span>Built with plain HTML and CSS, hosted on GitHub Pages.</span>\n        </div>', '          <span>Built with plain HTML and CSS, hosted on GitHub Pages.</span>\n          <span>Last updated: December 2026</span>\n        </div>'),
    ])

patch("research.html", [
    ('          <p class="lead">\n            Data streams, medical images, sensor networks and the built environment. The common question:\n            how do we learn well when data arrives fast, changes shape and cannot be stored?\n          </p>\n        </div>\n      </section>', '          <p class="lead">\n            Data streams, medical images, sensor networks and the built environment. The common question:\n            how do we learn well when data arrives fast, changes shape and cannot be stored?\n          </p>\n          <nav class="jump-links" aria-label="On this page">\n            <a href="#themes">Themes</a>\n            <a href="#funding">Funding</a>\n            <a href="#publications">Publications</a>\n          </nav>\n        </div>\n      </section>'),
    ('      <section class="section">\n        <div class="container">\n          <div class="section-head reveal">\n            <span class="eyebrow">Themes</span>', '      <section class="section" id="themes">\n        <div class="container">\n          <div class="section-head reveal">\n            <span class="eyebrow">Themes</span>'),
    ('      <section class="section section--surface">\n        <div class="container">\n          <div class="section-head reveal">\n            <span class="eyebrow">Funding</span>', '      <section class="section section--surface" id="funding">\n        <div class="container">\n          <div class="section-head reveal">\n            <span class="eyebrow">Funding</span>'),
    ('      <section class="section">\n        <div class="container">\n          <div class="section-head reveal">\n            <span class="eyebrow">Publications</span>', '      <section class="section" id="publications">\n        <div class="container">\n          <div class="section-head reveal">\n            <span class="eyebrow">Publications</span>'),
])

patch("styles.css", [
    ('a {\n  color: inherit;\n  text-decoration: none;\n}', 'a {\n  color: inherit;\n  text-decoration: none;\n}\n\n.skip-link {\n  position: fixed;\n  top: 0.75rem;\n  left: 0.75rem;\n  z-index: 100;\n  padding: 0.65rem 1rem;\n  border-radius: 999px;\n  background: var(--ink);\n  color: #fff;\n  font-size: 0.9rem;\n  font-weight: 500;\n  transform: translateY(-200%);\n  transition: transform 0.2s ease;\n}\n\n.skip-link:focus {\n  transform: none;\n}\n\na:focus-visible,\nbutton:focus-visible {\n  outline: 3px solid var(--accent);\n  outline-offset: 3px;\n}\n\n.band a:focus-visible,\n.profile-panel a:focus-visible,\n.site-footer a:focus-visible {\n  outline-color: #a5b4fc;\n}'),
    ('.section--tight {\n  padding: clamp(2.5rem, 5vw, 4rem) 0;\n}', '.section--tight {\n  padding: clamp(2.5rem, 5vw, 4rem) 0;\n}\n\nsection[id] {\n  scroll-margin-top: 6rem;\n}'),
    ('.breadcrumb span {\n  color: var(--line-strong);\n}', '.breadcrumb span {\n  color: var(--line-strong);\n}\n\n.jump-links {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0.55rem;\n  margin-top: 1.75rem;\n}\n\n.jump-links a {\n  display: inline-flex;\n  align-items: center;\n  padding: 0.45rem 0.95rem;\n  border-radius: 999px;\n  border: 1px solid var(--line-strong);\n  background: rgba(255, 255, 255, 0.6);\n  font-size: 0.86rem;\n  font-weight: 500;\n  color: var(--ink-soft);\n  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;\n}\n\n.jump-links a:hover {\n  background: var(--ink);\n  border-color: var(--ink);\n  color: #fff;\n}'),
])
