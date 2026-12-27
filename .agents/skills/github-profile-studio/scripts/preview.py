"""Shows README work the way GitHub will, before anything is published.

  board  SKETCHES --out board.html      every NAME-dark.svg/NAME-light.svg pair, captions from ideas.json
  page   REPO --out preview.html        the README in a GitHub-like page, one file you can open or send
  frames FILE.svg --out frames.png      the whole loop of an animation as one contact sheet
  live   URL --out FOLDER               screenshots of a public GitHub page: dark, light, phone

board and page also save PNGs next to the HTML. Their PNGs show the finished pictures, without motion: use frames
to judge movement. live waits (--wait) and catches loops wherever they are. ideas.json: [{"file": "NAME", "title": "...", "why": "..."}]
"""
import argparse, base64, json, re, sys
from html import escape
from pathlib import Path
from urllib.parse import urlsplit

sys.stdout.reconfigure(encoding="utf-8")
CSS = """body{margin:0;font:16px/1.5 -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;background:#fff;color:#1f2328}
article{box-sizing:border-box;max-width:894px;margin:auto;padding:24px}a{color:#0969da}img{max-width:100%}p,table,ul,ol,pre{margin:0 0 16px}
h1,h2{padding-bottom:.3em;border-bottom:1px solid #d1d9e0b3}h1{font-size:2em}h2{font-size:1.5em}h1,h2,h3{margin:24px 0 16px;line-height:1.25}
table{border-collapse:collapse;display:block;width:max-content;max-width:100%;overflow:auto}td,th{border:1px solid #d1d9e0;padding:6px 13px}
code,pre{font:85%/1.45 ui-monospace,Consolas,monospace;background:#818b981f;border-radius:6px}code{padding:.2em .4em}pre{padding:16px;overflow:auto}pre code{padding:0;background:none;font-size:100%}
blockquote{margin:0 0 16px;padding:0 1em;border-left:.25em solid #d1d9e0;color:#59636e}hr{height:.25em;border:0;background:#d1d9e0}
@media(prefers-color-scheme:dark){body{background:#0d1117;color:#f0f6fc}a{color:#4493f8}h1,h2{border-color:#3d444db3}td,th{border-color:#3d444d}blockquote{border-color:#3d444d;color:#9198a1}hr{background:#3d444d}}"""
# Pages made here show pictures and styles only. Scripts, frames and forms never run, like on GitHub.
CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: https:; style-src \'unsafe-inline\'">'
STRIPPED = re.compile(r"<(?=/?(?:script|style|meta|link|base|iframe|object|embed|form|svg|title|textarea|xmp|noembed|noframes|plaintext)\b)", re.I)
TYPES = ("svg", "png", "jpg", "jpeg", "gif", "webp")
data = lambda f: {"svg": "data:image/svg+xml", "png": "data:image/png", "jpg": "data:image/jpeg", "jpeg": "data:image/jpeg", "gif": "data:image/gif", "webp": "data:image/webp"}[f.suffix[1:].lower()] + ";base64," + base64.b64encode(f.read_bytes()).decode()
uri = lambda f: Path(f).resolve().as_uri()


def browser():
    from playwright.sync_api import sync_playwright
    return sync_playwright()


def launch(p):
    """Opens a browser that is already on this computer: Playwright's own, Chrome or Edge."""
    for how in ({}, {"channel": "chrome"}, {"channel": "msedge"}):
        try: return p.chromium.launch(**how)
        except Exception: pass
    sys.exit("No browser for previews. Install Chrome or Edge, then run again.")


def shoot(url, out, views, wait, target=None):
    with browser() as p:
        b, pages = launch(p), []
        for name, w, scheme in views:
            g = b.new_page(viewport={"width": w, "height": 900}, color_scheme=scheme); g.goto(url, timeout=45000); pages.append((name, w, g))
        pages[-1][2].wait_for_timeout(wait)
        for name, w, g in pages:
            f = f"{out}-{name}.png"; t = g.locator(target).first if target else None
            if t and t.count(): t.screenshot(path=f)
            else: g.screenshot(path=f, full_page=True)
            broken = g.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.alt||i.src.slice(0,80))")
            wide = g.evaluate("document.documentElement.scrollWidth") - w
            print(f, "| broken images:", broken or "none", "| sideways scroll:", f"{wide}px" if wide > 0 else "none")
        b.close()


def stills(a, views):
    """Photographs the page with every drawing frozen on its finished picture. The browser's own
    reduced-motion setting does not reach drawings inside <img>."""
    def freeze(m):
        s = base64.b64decode(m[1]).decode("utf-8").replace("</svg>", "<style>*,*::before,*::after{animation:none!important}</style></svg>")
        return "data:image/svg+xml;base64," + base64.b64encode(s.encode()).decode()
    t = Path(a.out).with_suffix(".still.html")
    t.write_text(re.sub(r"data:image/svg\+xml;base64,([A-Za-z0-9+/=]+)", freeze, Path(a.out).read_text("utf-8")), "utf-8")
    try: shoot(uri(t), a.out.rsplit(".", 1)[0], views, 800)
    finally: t.unlink()


def board(a):
    d = Path(a.path); ideas = json.loads((d / "ideas.json").read_text("utf-8")) if (d / "ideas.json").exists() else [
        dict(file=f.name[:-9], title=f.name[:-9], why="") for f in sorted(d.glob("*-dark.svg"))]
    h = [f'<!doctype html><meta charset="utf-8">{CSP}<meta name="viewport" content="width=device-width"><title>Signature ideas</title><style>'
         'body{margin:0;padding:32px 24px;font:16px/1.5 system-ui,sans-serif;background:#eef0f3;color:#1f2328}section{max-width:1160px;margin:0 auto 64px}h2{margin:0;font-size:26px}p{margin:4px 0 16px;max-width:65ch}'
         '.d{background:#0d1117}.l{background:#fff}.f{padding:24px;border-radius:12px;box-sizing:border-box}.f img{display:block;width:100%}.m{max-width:894px}.r{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:14px;margin-top:14px;align-items:start}'
         '@media(max-width:800px){.r{grid-template-columns:1fr}}</style>']
    for i, x in enumerate(ideas, 1):
        dk, lt = data(d / f"{x['file']}-dark.svg"), data(d / f"{x['file']}-light.svg")
        h.append(f'<section><h2>{i}. {escape(x["title"])}</h2><p>{escape(x.get("why", ""))}</p><div class="f d m"><img src="{dk}"></div>'
                 f'<div class="r"><div class="f l"><img src="{lt}"></div><div class="f d"><img src="{dk}"></div></div></section>')
    Path(a.out).write_text("".join(h), "utf-8"); stills(a, [("board", 1200, "light")])


def page(a):
    from markdown_it import MarkdownIt
    d = Path(a.path); f = next(x for x in d.iterdir() if x.name.lower() == "readme.md")
    html = MarkdownIt("commonmark").enable(["table", "strikethrough"]).render(f.read_text("utf-8"))
    html = STRIPPED.sub("&lt;", html)
    def inline(m):
        t = (d / re.split(r"[?#]", m[3])[0]).resolve()
        ok = t.is_relative_to(d.resolve()) and t.is_file() and t.suffix[1:].lower() in TYPES
        return f'{m[1]}={m[2]}{data(t)}{m[2]}' if ok else m[0]
    html = re.sub(r'\b(src|srcset)=(["\'])(?!https?:|data:)([^"\']+)\2', inline, html)
    Path(a.out).write_text(f'<!doctype html><meta charset="utf-8">{CSP}<meta name="viewport" content="width=device-width"><title>Preview</title><style>{CSS}</style><article>{html}</article>', "utf-8")
    stills(a, [("dark", 894, "dark"), ("light", 894, "light"), ("phone", 390, "dark")])


def frames(a):
    import io
    from PIL import Image, ImageDraw
    s = Path(a.path).read_text("utf-8"); vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', s)[1].split()]
    w, h = 480, max(1, round(480 * vb[3] / vb[2]))
    with browser() as p:
        b = launch(p); bg = "#ffffff" if "light" in Path(a.path).stem else "#0d1117"
        def tab(motion):
            g = b.new_page(viewport={"width": w, "height": h}, reduced_motion=motion); g.set_content(f'{CSP}<style>body{{margin:0;background:{bg}}}svg{{width:100%;height:auto;display:block}}</style>{s}'); return g
        g = tab("no-preference")
        info = g.evaluate("""()=>{const A=document.getAnimations().map(a=>a.effect.getComputedTiming());const inf=A.filter(t=>t.iterations===Infinity);
          return {n:A.length,loop:Math.max(0,...inf.map(t=>t.duration)),lead:Math.max(0,...A.map(t=>t.iterations===Infinity?t.delay:t.endTime)),smil:document.querySelectorAll('animate,animateTransform,animateMotion,set').length}}""")
        end = info["lead"] + info["loop"] if info["loop"] else info["lead"] or 6000
        times = [end * i / (a.count - 1) for i in range(a.count)]
        shots = []
        for t in times:
            g.evaluate("t=>{document.getAnimations().forEach(a=>{a.pause();a.currentTime=t});const s=document.querySelector('svg');s.pauseAnimations();s.setCurrentTime(t/1000)}", t)
            shots.append((f"{t / 1000:.1f}s", Image.open(io.BytesIO(g.screenshot()))))
        shots.append(("reduced motion", Image.open(io.BytesIO(tab("reduce").screenshot())))); b.close()
    cols = 3; o = Image.new("RGB", (cols * (w + 8), -(-len(shots) // cols) * (h + 26)), "#777"); dr = ImageDraw.Draw(o)
    for i, (t, im) in enumerate(shots):
        x, y = i % cols * (w + 8), i // cols * (h + 26); o.paste(im, (x, y + 18)); dr.text((x + 4, y + 3), t, fill="#fff")
    o.save(a.out); print(f"{a.out}: {info['n'] + info['smil']} animations, {end / 1000:.1f}s shown, last frame is the reduced-motion picture")


def live(a):
    u = urlsplit(a.path)
    if u.scheme != "https" or u.netloc != "github.com": sys.exit("live only opens pages that start with https://github.com/")
    Path(a.out).mkdir(parents=True, exist_ok=True)
    shoot(a.path, str(Path(a.out, "live")), [("dark", 1360, "dark"), ("light", 1360, "light"), ("phone", 390, "dark")], a.wait, "article.markdown-body")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("mode", choices=["board", "page", "frames", "live"]); p.add_argument("path"); p.add_argument("--out", required=True)
    p.add_argument("--wait", type=int, default=6000, help="ms before the live screenshot"); p.add_argument("--count", type=int, default=14, help="frames")
    a = p.parse_args(); {"board": board, "page": page, "frames": frames, "live": live}[a.mode](a)


if __name__ == "__main__":
    main()
