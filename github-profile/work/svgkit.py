"""Drawing helpers for README SVGs. Shapes and text only: the ideas are yours.

GitHub shows SVGs as images, so web fonts and scripts never load. Every word is
shaped with HarfBuzz (kerning, accents, Arabic, Hebrew, Devanagari) and drawn as outlines.

    from svgkit import Font, text, svg, save
    f = Font("Archivo", wght=800, wdth=110)
    body = lambda t: text(f, "Name", 200, x=0, y=240, fill=t["ink"])
    save("assets", "signature", 1520, 400, body, THEMES, title="Name")
"""
import base64, io, json, sys, unicodedata
from html import escape
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path

HERE = Path(__file__).resolve().parent
FONTS = HERE / "fonts" if (HERE / "fonts").is_dir() else HERE.parent / "assets" / "fonts"  # a copy kept with someone's sources carries its own fonts


class Font:
    """A bundled family name ("Archivo") or a path to any .ttf/.otf, plus variable axes."""

    def __init__(self, name, **axes):
        path = Path(name) if Path(name).suffix else FONTS / f"{name}.ttf"
        if not path.exists():
            sys.exit(f"Font not found: {path}. Bundled: {', '.join(sorted(p.stem for p in FONTS.glob('*.ttf')))}")
        face = hb.Face(hb.Blob.from_file_path(str(path)))
        self.name, self.upem, self.hb = path.stem, face.upem, hb.Font(face)
        if axes:
            self.hb.set_variations(axes)


def seat_marks(font, s, buf):
    """Some fonts have no position for stacked accents such as ọ̀ and drop them on the next letter,
    which misspells a name. Returns {glyph index: (dx, dy)} that puts those accents back over their letter."""
    fix, base, pen_x = {}, None, 0
    for i, (info, pos) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        e = font.hb.get_glyph_extents(info.codepoint)
        left = pen_x + pos.x_offset + (e.x_bearing if e else 0); mid = left + (e.width / 2 if e else 0)
        same = base and base[0] == info.cluster
        if same and e and any(unicodedata.combining(c) in (220, 230) for c in s[info.cluster + 1:info.cluster + 4]) and not base[1] <= mid <= base[2]:
            top = e.y_bearing + pos.y_offset; low = top + e.height  # height is negative
            dy = max(0, base[3] + font.upem * .04 - low) if top > base[3] / 2 else 0
            fix[i] = ((base[1] + base[2]) / 2 - mid, dy)
        elif not same and e:
            base = (info.cluster, left, left + e.width, e.y_bearing)
        pen_x += pos.x_advance
    return fix


def glyphs(font, s, size, x=0, y=0, track=0):
    """Outlines in visual order: [(path, left, right)], and the total width."""
    s = unicodedata.normalize("NFC", s); buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties(); hb.shape(font.hb, buf)
    missing = sorted({s[i.cluster] for i in buf.glyph_infos if i.codepoint == 0})
    if missing:
        sys.exit(f"{font.name} cannot draw {' '.join(missing)} in {s!r}. Use another font for this text.")
    if buf.direction == "rtl" and track:
        track = 0  # spacing out joined scripts breaks the joins
    k, cx, out = size / font.upem, x, []
    fix = seat_marks(font, s, buf) if buf.direction == "ltr" else {}
    for i, (info, pos) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        dx, dy = fix.get(i, (0, 0))
        pen = SVGPathPen(None, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
        font.hb.draw_glyph_with_pen(info.codepoint, TransformPen(pen, (k, 0, 0, -k, cx + (pos.x_offset + dx) * k, y - (pos.y_offset + dy) * k)))
        adv = pos.x_advance * k + (track if pos.x_advance and i not in fix else 0)
        out.append((pen.getCommands(), cx, cx + adv)); cx += adv
    return out, cx - x


def width(font, s, size, track=0):
    return glyphs(font, s, size, track=track)[1]


def fit(font, s, target, track=0):
    """Font size at which s is target units wide. track is a share of the size, e.g. -0.02."""
    return target / width(font, s, 1000, track * 1000) * 1000


def outline(font, s, size, x=0, y=0, track=0, anchor="start"):
    """One path string for s. Use it for masks, clips and line drawing. anchor: start, middle, end."""
    x -= {"start": 0, "middle": .5, "end": 1}[anchor] * width(font, s, size, track)
    return "".join(p for p, _, _ in glyphs(font, s, size, x, y, track)[0])


def text(font, s, size, x=0, y=0, fill="#000", track=0, anchor="start", attrs=""):
    return f'<path {attrs} fill="{fill}" d="{outline(font, s, size, x, y, track, anchor)}"/>'


def bounds(path):
    """(left, top, right, bottom) of a path string, for placing things around real ink."""
    pen = BoundsPen(None); parse_path(path, pen); return pen.bounds


def cut(id, w, h, *shapes):
    """A mask that removes shapes (SVG strings painted #000), so layers can pass over and under each other
    without painting a background colour. Use with mask="url(#id)"."""
    return f'<mask id="{id}" maskUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><rect width="{w}" height="{h}" fill="#fff"/>{"".join(shapes)}</mask>'


def image(src, w, h, quality=82, crop=None):
    """A picture as a data URI, resized to w x h. Linked files do not load inside a README SVG."""
    from PIL import Image
    im = Image.open(src).convert("RGB")
    if crop: im = im.crop(crop)
    b = io.BytesIO(); im.resize((w, h), Image.LANCZOS).save(b, "JPEG", quality=quality)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()


def svg(w, h, body, title, css="", size=None):
    """Whole document. Write CSS animations so the drawing without them is the finished picture:
    that is what people with reduced motion get."""
    still = "@media (prefers-reduced-motion:reduce){*{animation:none!important}}" if css else ""
    dim = f' width="{size[0]}" height="{size[1]}"' if size else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}"{dim} role="img" aria-label="{escape(title)}">'
            f'<title>{escape(title)}</title>{f"<style>{css}{still}</style>" if css else ""}{body}</svg>\n')


def save(folder, name, w, h, draw, themes, title, css="", size=None):
    """Writes name-dark.svg and name-light.svg. draw and css may be functions of the theme."""
    Path(folder).mkdir(parents=True, exist_ok=True)
    call = lambda v, t: v(t) if callable(v) else v
    for key in ("dark", "light"):
        s = svg(w, h, call(draw, themes[key]), title, call(css, themes[key]), size)
        Path(folder, f"{name}-{key}.svg").write_text(s, "utf-8", newline="\n")
        print(f"{name}-{key}.svg {len(s.encode()) // 1024} KB")
