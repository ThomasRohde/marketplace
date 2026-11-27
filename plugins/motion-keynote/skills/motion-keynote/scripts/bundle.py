"""Bundle a deck definition and the local Motion Keynote player into one offline HTML file."""
import argparse
from html import escape
from pathlib import Path
import re


def inline_script(source):
    # A literal closing tag inside a JS string can otherwise end the HTML script early.
    return re.sub(r"</script", lambda match: "<\\/" + match.group(0)[2:], source, flags=re.IGNORECASE)


def bundle(source, output, title):
    player = Path(__file__).resolve().parents[1] / "assets" / "player.js"
    if output.resolve() in {source.resolve(), player.resolve()}:
        raise ValueError("Choose a different destination for the HTML file.")
    scripts = [inline_script(file.read_text(encoding="utf-8-sig")) for file in (player, source)]
    document = (
        '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
        f'<title>{escape(title)}</title></head><body>\n'
        '<noscript>This presentation uses JavaScript. Enable it to play the talk.</noscript>\n'
        + "\n".join(f"<script>\n{text}\n</script>" for text in scripts)
        + "\n</body></html>\n"
    )
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(document, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="JavaScript calling MotionKeynote.mount")
    parser.add_argument("output", type=Path, help="Destination .html file")
    parser.add_argument("--title", default="Motion Keynote")
    args = parser.parse_args()
    bundle(args.source, args.output, args.title)
