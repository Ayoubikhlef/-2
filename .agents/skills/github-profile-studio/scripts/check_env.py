"""Reports what this computer is missing. Installs nothing."""
import importlib.util, shutil, sys
from pathlib import Path

NEED = {"fontTools": "fonttools", "uharfbuzz": "uharfbuzz", "PIL": "pillow", "markdown_it": "markdown-it-py", "playwright": "playwright"}


def main():
    missing = [pkg for mod, pkg in NEED.items() if importlib.util.find_spec(mod) is None]
    print("python", sys.version.split()[0], "ok" if sys.version_info >= (3, 11) else "TOO OLD, needs 3.11 or newer")
    print("git", "ok" if shutil.which("git") else "MISSING")
    print("packages", f"MISSING: {', '.join(missing)}. Exact versions are in {Path(__file__).with_name('requirements.txt')}" if missing else "ok")
    if "playwright" not in missing:
        from preview import browser, launch
        try:
            with browser() as p: launch(p).close()
            print("browser ok")
        except SystemExit as e:
            print("browser MISSING.", e); missing.append("browser")
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
