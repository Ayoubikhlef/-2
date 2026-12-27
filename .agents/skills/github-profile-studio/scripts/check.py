"""Checks a repo folder with a README before it is pushed.

  python check.py REPO --email 123+login@users.noreply.github.com [--profile]

FAIL lines must be fixed. WARN lines need a look. --profile adds the rules for the profile README itself.
"""
import argparse, re, subprocess, sys
import xml.etree.ElementTree as ET
from pathlib import Path

from audit import WIDGETS

sys.stdout.reconfigure(encoding="utf-8")


def main():
    p = argparse.ArgumentParser(); p.add_argument("repo"); p.add_argument("--email"); p.add_argument("--profile", action="store_true"); a = p.parse_args()
    d, bad, warn = Path(a.repo), [], []
    f = next((x for x in d.iterdir() if x.name.lower() == "readme.md"), None)
    if not f: sys.exit("FAIL no README.md")
    md = f.read_text("utf-8"); used = set()
    for tag in re.findall(r"<img\b[^>]*>", md):
        if not re.search(r'\balt="[^"]+"', tag): bad.append(f"image without alt text: {tag[:90]}")
    if re.search(r"!\[\s*\]\(", md): bad.append("markdown image without alt text")
    refs = re.findall(r'\b(?:src|srcset|href)="([^"]+)"', md) + re.findall(r"\]\(([^)\s]+)", md)
    for r in refs:
        if re.match(r"[a-z][a-z+.-]*:|#|//", r): continue
        t = (d / re.split(r"[?#]", r)[0].lstrip("/")).resolve()
        if not t.is_relative_to(d.resolve()): bad.append(f"path leaves the repo: {r}")
        elif t.exists(): used.add(t)
        else: bad.append(f"path does not exist: {r}")
    for x in WIDGETS:
        if x in md: bad.append(f"third-party widget {x}: it can go blank and looks like everyone else's")
    for r in used:
        if r.suffix == ".svg" and re.search(r"-(dark|light)$", r.stem):
            other = r.with_name(r.name.replace("-dark.svg", "-light.svg") if "-dark" in r.name else r.name.replace("-light.svg", "-dark.svg"))
            if other not in used: bad.append(f"{r.name} is used without {other.name}")
    total = 0
    for s in sorted(x for x in d.rglob("*.svg") if ".git" not in x.parts and "node_modules" not in x.parts):
        t = s.read_text("utf-8"); kb = s.stat().st_size // 1024; mine = s.resolve() in used; total += kb if mine else 0
        try: ET.fromstring(t)
        except ET.ParseError as e: bad.append(f"{s.name}: not valid XML ({e})"); continue
        if not mine: warn.append(f"{s.name}: not used by the README"); continue
        for rx, why in ((r"<script", "scripts never run"), (r"<foreignObject", "HTML inside SVG is unreliable, draw it"), (r"<text\b", "text uses the visitor's fonts, outline it with svgkit"),
                        (r'(?:href|src)="(?!#|data:)', "linked files do not load"), (r"url\(\s*[\"']?(?!#|data:)", "linked files do not load"), (r"@import", "linked styles do not load")):
            if re.search(rx, t): bad.append(f"{s.name}: {why}")
        if ("@keyframes" in t) and "prefers-reduced-motion" not in t: bad.append(f"{s.name}: animated without a reduced-motion rule")
        if "<animate" in t: warn.append(f"{s.name}: SMIL animation ignores reduced motion, prefer CSS")
        if not re.search(r"<title>|aria-label=", t): bad.append(f"{s.name}: no title")
        if "viewBox" not in t: bad.append(f"{s.name}: no viewBox, it will not scale")
        if kb > 400: warn.append(f"{s.name}: {kb} KB, heavy on a phone")
    if total > 1500: warn.append(f"images add up to {total} KB for both themes")
    if a.profile and "prefers-color-scheme" not in md: warn.append("no <picture> with a dark and light version")
    if md.count("img.shields.io") > 4: warn.append("a wall of badges")
    if (d / ".git").exists():
        g = lambda *x: subprocess.run(["git", *x], cwd=d, capture_output=True, text=True, encoding="utf-8").stdout.strip()
        if a.email:
            if g("config", "--local", "user.email") != a.email: bad.append(f"commits here would not use {a.email}. Run: git config --local user.email {a.email}")
            new = {e for e in g("log", "--format=%ae%n%ce", "HEAD", "--not", "--remotes").splitlines() if e} - {a.email}
            if new: bad.append("unpushed commits carry another email: " + ", ".join(sorted(new)))
    [print("FAIL", x) for x in bad]; [print("WARN", x) for x in warn]
    print("OK, nothing to fix" if not bad else f"{len(bad)} to fix"); sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
