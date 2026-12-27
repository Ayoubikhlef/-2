# Signatures

A signature is the one image someone remembers and could describe to a friend. It opens the page.

## Finding three ideas

Write down what is particular to this person: what their code actually does, the objects and words of that field, their place, their script, what they love outside work. Then find three pictures where **the idea and the lettering are the same thing**: remove the concept and the name falls apart.

Good raw material, to show the level and not to reuse: a compression library whose author's name squeezes to half its width and stays readable; a compiler author whose letters parse into a tree; a chess engine developer whose initial is the knight's path.

Make the three ideas differ in kind. Take each from a different row:

| Source | Question it answers |
|---|---|
| The work | What does the thing they built do, seen as a picture? |
| The person | Where are they from, what is their script, what do they love? |
| The craft | How do they work, what do they care about more than others? |
| The proof | What real output, data or screen of theirs can perform on stage? |

**The swap test:** put another developer's name on it. If it still works, it is decoration. Throw it away.

These fail the swap test for nearly everybody: terminal windows with typed text, neofetch cards, code rain, the snake eating contributions, badge walls, gradient waves, glass cards, floating planets, "</>" symbols. A terminal belongs only to someone who makes terminal tools, and then it should show their tool's real output.

## Drawing well

- **Size.** README images are about 850 px wide on a computer and 340 px on a phone. Draw on a 1520 wide canvas, so everything shrinks to 56% and then to 22%. Lettering that must be read on a phone needs to be 45 units or more. Everything smaller is texture.
- **One loud thing.** Usually the name. Let it fill the width.
- **A phone version** when the wide picture has details that matter: draw a taller 760 wide one with the same idea and add it to `<picture>` (see `page.md`).
- **No box, or a deliberate one.** Drawn straight onto GitHub's page (`#0D1117` dark, `#FFFFFF` light) a signature feels native. A full background colour works when it is part of the idea. A thin rounded card around everything does not.
- **Two themes, designed twice.** Change the values, not only the text colour. Look at both.
- **Three or four colours**, from the person or their work. If you catch yourself choosing purple on black for no reason, go back to the facts sheet.
- **Real things stay real.** If a number, date or output appears in the art, ask the person for it from a real run. If a map or pattern is invented, tell the person.

## Fonts

`Font("Name")` loads a bundled one. All are open licence (OFL), so outlines can be published.

| Font | Character | Axes |
|---|---|---|
| Archivo | grotesque, from condensed to wide | wght 100-900, wdth 62-125 |
| BricolageGrotesque | lively, a bit odd | wght 200-800, wdth 75-100, opsz 12-96 |
| Fraunces | warm old-style serif | wght 100-900, opsz 9-144, SOFT 0-100, WONK 0-1 |
| JetBrainsMono | code, tables, Cyrillic | wght 100-800 |
| Unbounded | round, very wide, Cyrillic | wght 200-900 |
| Alexandria | Arabic and Latin that match | wght 100-900 |

For any other font or script, ask the person for the file of an open licence font (`Font("path/to/file.ttf")`), Google Fonts has many, and keep its licence with the sources. System fonts such as Segoe UI, Bahnschrift, Helvetica or SF are licensed to the computer, so leave them out. svgkit stops when a font cannot draw a letter, which beats an empty box on someone's profile.

Or draw the letters yourself from the idea: stitches, wires, folds, pixels. That is often the strongest option.

## Motion

- Start with the finished picture and animate towards it (`from` keyframes, `both` fill). People with reduced motion then get the finished picture, not an empty one.
- An opening of 2 to 4 seconds that lands and stays is enough. Loop only when something keeps happening in the idea, and let the finished state fill most of the loop. A looping image lower on the page will be met mid-loop.
- When several things loop together, give them the same duration and shift them all with `animation-delay` by the same base. A delay set on some elements and not on others makes them overlap.
- Use CSS inside the SVG. Scripts, hover, links and web fonts do not work in README images.
- Line drawing: `pathLength="1"`, animate `stroke-dasharray` from `0 1.01` to `1.01 0`.
- To pass one shape over or under another on any background, cut it with a mask (`cut()`), do not paint a background-coloured outline.

## Sketch files

One script, `work/sketch.py`, that writes `NAME-dark.svg` and `NAME-light.svg` for each idea into `work/sketches/`, plus `ideas.json`. First copy `scripts/svgkit.py` to `work/`, and the fonts you use, with their `-OFL.txt`, to `work/fonts/`. The sources then still work if this skill moves or goes away. Its docstrings are the manual.

Before showing the board, ask of each idea: can I read the name in one second, in both themes and at phone size? Does it pass the swap test? Would I be proud to have it? Redraw the weakest one.
