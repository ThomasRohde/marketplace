#!/usr/bin/env python3
from __future__ import annotations

import argparse
from pathlib import Path


def verify_pdf(pdf_path: Path, render_pages: bool = True, render_dir: Path | None = None) -> list[str]:
    issues: list[str] = []
    if not pdf_path.exists():
        return [f"Missing PDF: {pdf_path}"]
    if pdf_path.stat().st_size == 0:
        return [f"PDF is empty: {pdf_path}"]

    try:
        import fitz
    except ImportError:
        return ["PyMuPDF is not installed; only file existence could be checked"]

    doc = fitz.open(pdf_path)
    if doc.page_count == 0:
        issues.append("PDF has no pages")

    for page_num, page in enumerate(doc, start=1):
        text = page.get_text().strip()
        if not text:
            issues.append(f"Page {page_num} has no extractable text")
        if render_pages:
            target_dir = render_dir or pdf_path.parent
            target_dir.mkdir(parents=True, exist_ok=True)
            pix = page.get_pixmap(matrix=fitz.Matrix(1.5, 1.5))
            render_path = target_dir / f"{pdf_path.stem}_render_page_{page_num:03d}.png"
            pix.save(render_path)

    doc.close()
    return issues


def main() -> None:
    parser = argparse.ArgumentParser(description="Verify a generated vendor report PDF.")
    parser.add_argument("--pdf", required=True)
    parser.add_argument("--no-render", action="store_true")
    parser.add_argument("--render-dir", default="", help="Directory for rendered page PNGs.")
    args = parser.parse_args()

    issues = verify_pdf(
        Path(args.pdf),
        render_pages=not args.no_render,
        render_dir=Path(args.render_dir) if args.render_dir else None,
    )
    blocking = [issue for issue in issues if not issue.startswith("PyMuPDF is not installed")]
    if issues:
        print("PDF verification issues:")
        for issue in issues:
            print(f"- {issue}")
    if blocking:
        raise SystemExit(1)
    print("PDF verification passed")


if __name__ == "__main__":
    main()
