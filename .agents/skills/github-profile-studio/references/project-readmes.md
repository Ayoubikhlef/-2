# Project READMEs

A visitor's next click after the profile. Do at most two in one session, after the profile is done. Each is its own branch and its own approval.

1. **Read it**, in the person's own copy on their computer. Compare the current README with the code: the real package name, version and licence, the commands that exist, every feature that is promised and missing. Then write the commands a stranger would type, as a short list, and ask the person to try them and paste what they saw.
2. **Ask** what the code cannot tell: who uses it, what is unfinished, why it exists.
3. **Write** in this order, and skip what does not apply:
   - Name, and one line on what it does and for whom.
   - An image or real output that proves it, in the profile's visual world but quieter.
   - The shortest path to a first result: install, one command, what they will see.
   - What it does, short. What it does not do yet, honestly.
   - More usage, configuration, development. Long parts go in `docs/` or `<details>`.
   - Contributing, licence, who made it.
4. **Keep** badges for things that are checked automatically (tests, version, licence), existing useful docs, and other people's credits.
5. **Every command** in the new README is one the person tried, with the output they really got. Leave out what nobody tried, or say in the README that it is untested.

Package pages such as npm and PyPI show the README of the last release and need full image addresses. Tell the person if that matters.

Change the README and its images only. If you find a bug, report it and leave the code alone.

Run `check.py` on the repo, preview it with `preview.py page`, and get a yes. If others contribute to the repo, open a pull request instead of pushing to its default branch.
