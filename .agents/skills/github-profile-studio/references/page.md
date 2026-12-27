# The page

## Shape

Two screens on a computer. Each part earns its place for the visitor chosen in the facts sheet.

1. **Signature.**
2. **Who they are**, in one or two lines: role, what they make, for whom. Then job status, if they agreed to say it.
3. **The main project, shown.** An image that proves it: the real screen, real output, or a drawing of what it does, in the signature's world. One paragraph: what it is, for whom, their part. Links: code, live, contribute.
4. **One to three other projects**, each with an image, one line and what they did. Label client, team and course work.
5. **Tools**, one line of plain text. Only what they would accept questions about.
6. **Links**, once. Links near the top instead if contact is the goal.
7. A closing image, if something deserves it: the contribution graph, or a second idea they liked.

With fewer projects, make it shorter. One project told well beats four thin ones, and an honest small page beats a padded one.

**The signature's world continues down the page.** The same colours, line or object frames the project images and the link buttons. When the art stops after the first image, the rest reads like any other README.

## The level to reach

A strong signature over plain paragraphs still looks unfinished. Before showing the page, compare it with this:

- **A headline** under the signature: what they stand for, in three to six words. "Money that always adds up." Write it as a `#` heading, so it is the largest text after the signature.
- **Links as small drawn buttons**, one filled with the accent colour and the others outlined, `height="36"`.
- **The main project as one large product shot**, full width: its name and promise in type, next to its real screen. A tilt, two overlapping windows or its own colours behind it give depth. Whatever overlaps the screen covers empty space, never its content.
- **Two more projects side by side**, both images the same size, in frames from the palette.
- **One accent colour**, one or two supporting colours, one display font. Big coloured lettering belongs to the signature alone. If a project image is mostly lettering, show the thing itself.

A command line tool or a library has screens too: its terminal output, the code someone writes with it, or a page of its results. Ask the person to run it and give you the output.

## Words

- Plain and specific, in their voice. Say what the thing does before how it is made.
- Everything comes from `work/facts.md`. If a sentence needs a fact that is not there, ask or cut it.
- Cut "passionate", "crafting", "seamless", "scalable solutions", "always learning". Skip emoji unless they use them.
- Avoid numbers that age, such as star counts. GitHub shows them already.
- Keep anything another workflow writes, with both of its comment markers, exactly as they are.

## Images in markdown

```html
<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/signature-phone-dark.svg">
  <source media="(max-width: 600px)" srcset="assets/signature-phone-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/signature-dark.svg">
  <img src="assets/signature-light.svg" width="100%" alt="What it says and shows, in words">
</picture>
```

- The two phone lines are only for a phone version. Leave them out otherwise.
- Alt text carries the content: names and labels inside the art, not "banner".
- A link needs its own image wrapped in `<a>`. Links inside an SVG do nothing.
- GitHub removes `style`, `class` and scripts. What works: `align`, `width`, `height`, `<br>`, tables, `<details>`, `<kbd>`.
- Leave a blank line between an HTML block and markdown, or the markdown is printed as text.
- Tables put projects side by side on phones too. Use two columns at most, and short text.

## Pictures of projects

- `image()` in svgkit puts a screenshot inside an SVG, so it can have the signature's frame. Resize to about twice the shown size, quality around 82.
- Ask the person for screenshots of their own product, on public pages or demo data. Look at every one for names, emails, balances and notifications before using it.
- No screen to show? Draw what the tool does with its real input and output. If you have neither, give the project one good line of text and no picture.
- When one image stacks two examples, leave clearly more space between them than inside each one, or they read as one.

## Contribution graph (optional)

Copy `assets/graph.py` to `repo/scripts/` and write `repo/scripts/graph.json`:

```json
{"user": "login", "word": "NAME",
 "dark": {"empty": "#1B1F2B", "word": "#...", "levels": ["#...", "#...", "#...", "#..."]},
 "light": {"empty": "#ECEEF1", "word": "#...", "levels": ["#...", "#...", "#...", "#..."]}}
```

`word` takes A-Z, 0-9, space and `- _ .`, up to about 13 letters. Write accented names without accents, and tell them. `python repo/scripts/graph.py` draws both images from the public calendar.

The picture shows the day it was drawn. Say so, and tell the person that the documentation of this skill, under "The daily graph", explains how they can have GitHub redraw it every day. That is their choice and their step.
