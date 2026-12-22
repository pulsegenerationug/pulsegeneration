"""One-time SEO cleanup, 22 Dec 2026.

Run from the repository root: python tools/site-src/apply_seo_cleanup_20261222.py

* Internal product/demo links use clean canonical URLs plus data-product.
  site.js remembers the choice in sessionStorage and still accepts old
  ?product= links. This removes the query-string URL family Google reported
  as 129 "Alternate page with proper canonical tag" URLs.
* Adds MotoPulse to the demo selector (it was linked from pricing but absent).
* Removes account utility screens from sitemap.xml.
* Updates generators too, so a later rebuild keeps these changes.
"""
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, parse_qsl
import html
import re

ROOT = Path(__file__).resolve().parents[2]
changed = []


def read(f):
    return f.read_bytes().decode("utf-8")


def write_if_changed(f, original, updated):
    if original != updated:
        f.write_bytes(updated.encode("utf-8"))
        changed.append(str(f.relative_to(ROOT)))


# 1) Clean internal product links and bump the cache version on every page.
tag_re = re.compile(r"<a\b[^>]*>", re.I | re.S)
links = 0
for f in sorted(ROOT.rglob("*.html")):
    if "_next" in f.parts or ".git" in f.parts:
        continue
    original = read(f)

    def clean_anchor(m):
        global links
        tag = m.group(0)
        h = re.search(r'\bhref="([^"]*\?product=[^"]*)"', tag)
        if not h:
            return tag
        val = html.unescape(h.group(1))
        u = urlsplit(val)
        q = parse_qsl(u.query, keep_blank_values=True)
        products = [v for k, v in q if k == "product"]
        if len(products) != 1 or len(q) != 1:
            return tag
        new = urlunsplit((u.scheme, u.netloc, u.path, "", u.fragment))
        tag = tag[: h.start(1)] + html.escape(new, quote=True) + tag[h.end(1) :]
        if " data-product=" not in tag:
            tag = tag[:-1] + ' data-product="' + html.escape(products[0], quote=True) + '">'
        links += 1
        return tag

    updated = tag_re.sub(clean_anchor, original)
    updated = updated.replace("/site/site.js?v=15", "/site/site.js?v=16")
    write_if_changed(f, original, updated)
assert links in (0, 467), f"expected 467 product links (or none after cleanup), saw {links}"


# 2) MotoPulse is linked from pricing but was missing from the demo select.
demo_f = ROOT / "tools/site-src/pages/demo.html"
s = read(demo_f)
updated = s.replace(
    "<option>PulseProperty Pro</option><option value=\"\">Not sure yet</option>",
    "<option>PulseProperty Pro</option><option>MotoPulse</option><option value=\"\">Not sure yet</option>",
)
write_if_changed(demo_f, s, updated)
for f in sorted(ROOT.glob("**/demo/index.html")):
    if "_next" in f.parts:
        continue
    s = read(f)
    updated = re.sub(
        r'<select[^>]*id="d-product"[^>]*>.*?</select>',
        lambda m: m.group(0)
        if "<option>MotoPulse</option>" in m.group(0)
        else m.group(0).replace(
            "<option>PulseProperty Pro</option>",
            "<option>PulseProperty Pro</option><option>MotoPulse</option>",
        ),
        s,
        flags=re.S,
    )
    write_if_changed(f, s, updated)


# 3) Keep the prefill behaviour without putting product names in query strings.
js_f = ROOT / "site/site.js"
js_raw = read(js_f)
js_crlf = "\r\n" in js_raw
s = js_raw.replace("\r\n", "\n")
needle = '  $$("[data-contact-form]").forEach(function (form) {'
insert = (
    "  // Product choices are carried in data-product instead of ?product= URLs.\n"
    "  // This keeps every demo/contact link on its clean, canonical landing page.\n"
    '  $$("a[data-product]").forEach(function (a) {\n'
    '    a.addEventListener("click", function () {\n'
    '      try { sessionStorage.setItem("pg_product", a.getAttribute("data-product") || ""); } catch (e) {}\n'
    "    });\n"
    "  });\n\n"
)
if "sessionStorage.setItem(\"pg_product\"" not in s:
    assert s.count(needle) == 1
    s = s.replace(needle, insert + needle)
old = (
    '    var pre = new URLSearchParams(location.search).get("product");\n'
    "    if (pre && form.product) form.product.value = pre;"
)
new = (
    "    // Keep reading ?product= for old bookmarked links; new links use data-product.\n"
    '    var pre = new URLSearchParams(location.search).get("product");\n'
    '    if (!pre) { try { pre = sessionStorage.getItem("pg_product"); } catch (e) {} }\n'
    "    if (pre && form.product) form.product.value = pre;"
)
if new not in s:
    assert s.count(old) == 1
    s = s.replace(old, new)
if js_crlf:
    s = s.replace("\n", "\r\n")
write_if_changed(js_f, js_raw, s)


# 4) Source generators: future builds keep the clean markup and MotoPulse option.
build_f = ROOT / "tools/site-src/build.py"
s = read(build_f)
s = s.replace(
    'href="/demo/?product={n.replace(" ", "+")}"',
    'href="/demo/" data-product="{n}"',
)
s = s.replace(
    'href="/demo/?product={name.replace(" ", "+")}"',
    'href="/demo/" data-product="{name}"',
)
s = s.replace("/site/site.js?v=15", "/site/site.js?v=16")
write_if_changed(build_f, read(build_f), s)

app_f = ROOT / "tools/site-src/make_app_pages.py"
s = read(app_f)
s = s.replace(
    'href="/?product={a["name"].replace(" ", "%20")}#contact"',
    'href="/#contact" data-product="{a["name"]}"',
)
write_if_changed(app_f, read(app_f), s)

i18n_f = ROOT / "tools/site-src/i18n.py"
s = read(i18n_f)
if "NO_SITEMAP =" not in s:
    needle = '"/support/": "support/index.html", "/account/": "account/index.html"}'
    assert s.count(needle) == 1
    s = s.replace(
        needle,
        needle
        + "\n# Utility/account screens stay out of the XML sitemap. The root /account/ URL is\n"
        + "# also intentionally disallowed in robots.txt; localized copies are not useful\n"
        + '# search landing pages. They remain reachable from the account icon in the nav.\nNO_SITEMAP = {"/account/"}',
    )
if 'if path not in NO_SITEMAP' not in s:
    old = 'for l in LANGS for path in PAGES)'
    assert s.count(old) == 1
    s = s.replace(old, 'for l in LANGS for path in PAGES if path not in NO_SITEMAP)')
    old2 = '    p.write_text(s.replace("</urlset>", rows + "</urlset>"), encoding="utf-8", newline="\\n")'
    new2 = (
        '    s = re.sub(r"  <url><loc>%s/account/</loc>[^\\n]*\\n" % re.escape(BASE), "", s)\n'
        '    p.write_text(s.replace("</urlset>", rows + "</urlset>"), encoding="utf-8", newline="\\n")'
    )
    assert s.count(old2) == 1
    s = s.replace(old2, new2)
write_if_changed(i18n_f, read(i18n_f), s)


# 5) Remove account utility URLs from the live sitemap without changing its EOLs.
sm_f = ROOT / "sitemap.xml"
s = read(sm_f)
def drop_account(m):
    path = urlsplit(re.search(r"<loc>(.*?)</loc>", m.group(0)).group(1)).path
    return "" if re.fullmatch(r"/(?:[a-z]{2}/)?account/", path) else m.group(0)
updated = re.sub(r"  <url><loc>[^\r\n]+</loc>[^\r\n]*(?:\r?\n)", drop_account, s)
write_if_changed(sm_f, s, updated)

print(f"Changed {len(changed)} files; rewrote {links} product/demo links; sitemap URLs now {updated.count('<loc>')}.")
