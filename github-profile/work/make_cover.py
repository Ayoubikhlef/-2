import sys
sys.path.insert(0, "github-profile/work")
import svgkit

img = svgkit.image("github-profile/repo/assets/cover.jpg", 1200, 1589, quality=82)
body = f'<image href="{img}" x="0" y="0" width="1200" height="1589"/>'
out = svgkit.svg(1200, 1589, body, "AOS Tech Store cover")
open("github-profile/work/sketches/cover.svg", "w").write(out)
print("wrote github-profile/work/sketches/cover.svg")
