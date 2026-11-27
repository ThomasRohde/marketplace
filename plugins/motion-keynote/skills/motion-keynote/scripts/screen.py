"""Capture held frames, within-beat motion and scene boundaries of a Motion Keynote player."""
import argparse
import io
import math
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright


def contact_sheet(frames, destination, columns):
    width, height, caption = 384, 216, 23
    sheet = Image.new("RGB", (columns * width, math.ceil(len(frames) / columns) * (height + caption)), "#202225")
    pen = ImageDraw.Draw(sheet)
    for index, (label, raw) in enumerate(frames):
        x = index % columns * width
        y = index // columns * (height + caption)
        with Image.open(io.BytesIO(raw)) as frame:
            sheet.paste(frame.convert("RGB").resize((width, height), Image.Resampling.LANCZOS), (x, y))
        pen.text((x + 7, y + height + 4), label, fill="#ffffff")
    sheet.save(destination)


def capture(deck, directory, browser_path, viewport, action):
    directory.mkdir(parents=True, exist_ok=True)
    width, height = viewport
    errors = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=browser_path)
        page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(deck.resolve().as_uri() + "?still")
        page.wait_for_function("Boolean(window.motionDeck)", timeout=15000)
        scenes = page.evaluate("motionDeck.scenes")
        if action and not (0 <= action[0] < len(scenes) and 0 <= action[1] < scenes[action[0]]["beats"]):
            raise ValueError("Requested action has no such scene or beat")

        def frame(method, arguments):
            page.evaluate("([method,args]) => motionDeck[method](...args)", [method, arguments])
            return page.locator("#mk-player canvas").screenshot()

        holds, moves, handoffs = [], [], []
        for scene, item in enumerate(scenes):
            for beat in range(item["beats"]):
                label = f"{scene + 1}.{beat + 1}"
                holds.append((label, frame("seek", [scene, beat, 1])))
                if (scene, beat) == action:
                    for p in (0, .25, .5, .75, 1):
                        moves.append((f"{label}   {p:.0%}", frame("seek", [scene, beat, p])))
            if scene:
                for p in (0, .25, .5, .75, 1):
                    handoffs.append((f"{scene} to {scene + 1}   {p:.0%}", frame("sampleTransition", [scene - 1, scene, p])))
        browser.close()
    for name, frames, cols in (("holds", holds, 3), ("act", moves, 5), ("handoffs", handoffs, 5)):
        if frames:
            contact_sheet(frames, directory / (name + ".png"), cols)
    if errors:
        raise RuntimeError("\n".join(errors))
    print(f"{len(holds)} held frames, {len(moves)} action frames, {len(handoffs)} boundary samples")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("deck", type=Path)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--browser", help="Chromium-family executable (default: Playwright Chromium)")
    parser.add_argument("--viewport", nargs=2, type=int, default=(1280, 720), metavar=("WIDTH", "HEIGHT"))
    parser.add_argument("--action", nargs=2, type=int, metavar=("SCENE", "BEAT"), help="1-based scene and beat")
    args = parser.parse_args()
    capture(args.deck, args.directory, args.browser, args.viewport,
            tuple(v - 1 for v in args.action) if args.action else None)
