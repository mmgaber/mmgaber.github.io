from pathlib import Path

pages = ["index.html", "about.html", "research.html", "awards.html", "teaching.html", "contact.html"]
for name in pages:
    p = Path(name)
    s = p.read_text(encoding="utf-8")
    new = s.replace('data-count="13988"', 'data-count="14005"').replace("13,988", "14,005")
    if new != s:
        p.write_text(new, encoding="utf-8")
        print("Updated", name)
