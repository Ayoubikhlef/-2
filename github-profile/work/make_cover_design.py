import sys, io, base64
from pathlib import Path
sys.path.insert(0, "github-profile/work")
from svgkit import Font, text, image, svg, save

photo = image("github-profile/repo/assets/cover.jpg", 420, 560, quality=82)
# crop-like by using object-fit style not possible in svg image; we'll just embed
# create a circular mask
def make(theme):
    dark = theme["name"] == "dark"
    bg = theme["bg"]
    fg = theme["fg"]
    accent = theme["accent"]
    muted = theme["muted"]
    # photo as rounded rect on right
    photo_x, photo_y, photo_w, photo_h = 980, 40, 420, 560
    r = 32
    clip = f'<defs><clipPath id="photoClip"><rect x="{photo_x}" y="{photo_y}" width="{photo_w}" height="{photo_h}" rx="{r}" ry="{r}"/></clipPath></defs>'
    photo_el = f'<g clip-path="url(#photoClip)"><image href="{photo}" x="{photo_x}" y="{photo_y}" width="{photo_w}" height="{photo_h}" preserveAspectRatio="xMidYMid slice"/></g>'
    # subtle border
    border = f'<rect x="{photo_x}" y="{photo_y}" width="{photo_w}" height="{photo_h}" rx="{r}" ry="{r}" fill="none" stroke="{accent}" stroke-opacity="0.35" stroke-width="2"/>'
    # glow
    glow = f'<ellipse cx="1190" cy="320" rx="260" ry="260" fill="{accent}" fill-opacity="0.10"/>'
    # text
    name_font = Font("Unbounded", wght=700)
    sub_font = Font("Archivo", wght=400, wdth=100)
    tag_font = Font("JetBrainsMono", wght=500)
    name = text(name_font, "AOS Tech Store", 86, 90, 260, fill=fg)
    line = f'<rect x="90" y="300" width="120" height="4" rx="2" fill="{accent}"/>'
    tagline = text(sub_font, "Build. Ship. Improve.", 42, 90, 360, fill=muted)
    role = text(sub_font, "Modern web & software products", 34, 90, 420, fill=muted)
    url = text(tag_font, "aos-tech.store", 28, 90, 500, fill=accent)
    # small chips
    chips = []
    labels = ["Clean architecture", "Scalable", "Reliable"]
    cx = 90
    for lab in labels:
        w = len(lab) * 15 + 40
        chips.append(f'<rect x="{cx}" y="560" width="{w}" height="44" rx="22" fill="{accent}" fill-opacity="0.10" stroke="{accent}" stroke-opacity="0.25"/>')
        chips.append(text(tag_font, lab, 20, cx+20, 588, fill=muted))
        cx += w + 14
    return f'<rect width="1520" height="640" fill="{bg}"/>{glow}{clip}{photo_el}{border}{name}{line}{tagline}{role}{url}{"".join(chips)}'

THEMES = {
    "dark": {"name":"dark","bg":"#0D1117","fg":"#F0F6FC","muted":"#9DA7B3","accent":"#7C8CFF"},
    "light":{"name":"light","bg":"#FFFFFF","fg":"#111827","muted":"#5B6472","accent":"#4F5DFF"},
}
save("github-profile/repo/assets", "cover", 1520, 640, make, THEMES, title="AOS Tech Store - profile cover")
# also phone version
def make_phone(theme):
    dark = theme["name"] == "dark"
    bg = theme["bg"]; fg = theme["fg"]; accent = theme["accent"]; muted = theme["muted"]
    photo_x, photo_y, photo_w, photo_h = 60, 60, 640, 520
    r = 28
    clip = f'<defs><clipPath id="pClip"><rect x="{photo_x}" y="{photo_y}" width="{photo_w}" height="{photo_h}" rx="{r}" ry="{r}"/></clipPath></defs>'
    photo_el = f'<g clip-path="url(#pClip)"><image href="{image("github-profile/repo/assets/cover.jpg", 640, 520, quality=82)}" x="{photo_x}" y="{photo_y}" width="{photo_w}" height="{photo_h}" preserveAspectRatio="xMidYMid slice"/></g>'
    border = f'<rect x="{photo_x}" y="{photo_y}" width="{photo_w}" height="{photo_h}" rx="{r}" ry="{r}" fill="none" stroke="{accent}" stroke-opacity="0.35" stroke-width="2"/>'
    name_font = Font("Unbounded", wght=700)
    sub_font = Font("Archivo", wght=400, wdth=100)
    tag_font = Font("JetBrainsMono", wght=500)
    name = text(name_font, "AOS Tech Store", 72, 60, 700, fill=fg)
    line = f'<rect x="60" y="730" width="100" height="4" rx="2" fill="{accent}"/>'
    tagline = text(sub_font, "Build. Ship. Improve.", 40, 60, 790, fill=muted)
    url = text(tag_font, "aos-tech.store", 28, 60, 850, fill=accent)
    return f'<rect width="760" height="920" fill="{bg}"/>{clip}{photo_el}{border}{name}{line}{tagline}{url}'
save("github-profile/repo/assets", "cover-phone", 760, 920, make_phone, THEMES, title="AOS Tech Store - profile cover")
print("ok")
