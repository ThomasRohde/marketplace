#!/usr/bin/env python3
from __future__ import annotations

import argparse
import re
from pathlib import Path


def require_reportlab():
    try:
        from reportlab.lib import colors
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
        from reportlab.lib.units import mm
        from reportlab.platypus import (
            Image,
            KeepTogether,
            ListFlowable,
            ListItem,
            PageBreak,
            Paragraph,
            SimpleDocTemplate,
            Spacer,
            Table,
            TableStyle,
        )
    except ImportError as exc:  # pragma: no cover - dependency check
        raise SystemExit("reportlab is required for this PDF fallback") from exc
    return {
        "A4": A4,
        "Image": Image,
        "KeepTogether": KeepTogether,
        "ListFlowable": ListFlowable,
        "ListItem": ListItem,
        "PageBreak": PageBreak,
        "Paragraph": Paragraph,
        "ParagraphStyle": ParagraphStyle,
        "SimpleDocTemplate": SimpleDocTemplate,
        "Spacer": Spacer,
        "Table": Table,
        "TableStyle": TableStyle,
        "colors": colors,
        "getSampleStyleSheet": getSampleStyleSheet,
        "mm": mm,
    }


def clean_inline(text: str) -> str:
    text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    text = re.sub(r"\*\*(.*?)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"`([^`]+)`", r"<font name='Courier'>\1</font>", text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1 (\2)", text)
    return text


def split_table_row(line: str) -> list[str]:
    stripped = line.strip().strip("|")
    return [cell.strip() for cell in stripped.split("|")]


def is_separator(row: str) -> bool:
    cells = split_table_row(row)
    return bool(cells) and all(re.fullmatch(r":?-{3,}:?", cell or "") for cell in cells)


def make_table(rows: list[list[str]], styles: dict, rl: dict):
    if not rows:
        return rl["Table"]([])

    normalized = [
        [rl["Paragraph"](clean_inline(cell), styles["table"]) for cell in row]
        for row in rows
    ]

    cols = len(rows[0])
    if cols == 5:
        widths = [95, 70, 75, 55, 110]
    elif cols == 6:
        widths = [32, 58, 190, 165, 26, 42]
    elif cols == 3:
        widths = [120, 170, 220]
    else:
        widths = [510 / cols] * cols

    table = rl["Table"](normalized, colWidths=widths, repeatRows=1, hAlign="LEFT")
    table.setStyle(
        rl["TableStyle"](
            [
                ("BACKGROUND", (0, 0), (-1, 0), rl["colors"].HexColor("#e5e7eb")),
                ("TEXTCOLOR", (0, 0), (-1, 0), rl["colors"].HexColor("#111827")),
                ("GRID", (0, 0), (-1, -1), 0.35, rl["colors"].HexColor("#9ca3af")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 3),
                ("RIGHTPADDING", (0, 0), (-1, -1), 3),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
            ]
        )
    )
    return table


def header_footer(canvas, doc, rl: dict) -> None:
    canvas.saveState()
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(rl["colors"].HexColor("#4b5563"))
    canvas.drawString(doc.leftMargin, 10 * rl["mm"], "Internal research")
    canvas.drawRightString(rl["A4"][0] - doc.rightMargin, 10 * rl["mm"], f"Page {doc.page}")
    canvas.restoreState()


def build_pdf(markdown_path: Path, output_pdf: Path, base_dir: Path) -> None:
    rl = require_reportlab()

    styles = rl["getSampleStyleSheet"]()
    styles.add(rl["ParagraphStyle"](name="Title2", parent=styles["Title"], fontSize=20, leading=24, spaceAfter=10))
    styles.add(rl["ParagraphStyle"](name="H1x", parent=styles["Heading1"], fontSize=16, leading=20, spaceBefore=14, spaceAfter=6))
    styles.add(rl["ParagraphStyle"](name="H2x", parent=styles["Heading2"], fontSize=13, leading=16, spaceBefore=10, spaceAfter=4))
    styles.add(rl["ParagraphStyle"](name="H3x", parent=styles["Heading3"], fontSize=11, leading=14, spaceBefore=8, spaceAfter=3))
    styles.add(rl["ParagraphStyle"](name="Bodyx", parent=styles["BodyText"], fontSize=9.2, leading=12.2, spaceAfter=5))
    styles.add(rl["ParagraphStyle"](name="Disclaimer", parent=styles["BodyText"], fontSize=8.2, leading=10.5, borderColor=rl["colors"].HexColor("#9ca3af"), borderWidth=0.5, borderPadding=6, spaceAfter=8))
    styles.add(rl["ParagraphStyle"](name="Bulletx", parent=styles["BodyText"], fontSize=9.0, leading=11.5, leftIndent=10, firstLineIndent=-6, spaceAfter=2))
    styles.add(rl["ParagraphStyle"](name="table", parent=styles["BodyText"], fontSize=6.4, leading=7.6, wordWrap="CJK"))

    doc = rl["SimpleDocTemplate"](
        str(output_pdf),
        pagesize=rl["A4"],
        leftMargin=15 * rl["mm"],
        rightMargin=15 * rl["mm"],
        topMargin=15 * rl["mm"],
        bottomMargin=16 * rl["mm"],
        title=markdown_path.stem,
    )

    flow = []
    paragraph: list[str] = []
    bullets: list[str] = []
    table_rows: list[list[str]] = []
    in_disclaimer = False
    disclaimer_text: list[str] = []

    def flush_paragraph() -> None:
        nonlocal paragraph
        if paragraph:
            flow.append(rl["Paragraph"](clean_inline(" ".join(paragraph)), styles["Bodyx"]))
            paragraph = []

    def flush_bullets() -> None:
        nonlocal bullets
        if bullets:
            flow.append(
                rl["ListFlowable"](
                    [rl["ListItem"](rl["Paragraph"](clean_inline(item), styles["Bulletx"])) for item in bullets],
                    bulletType="bullet",
                    start="circle",
                    leftIndent=12,
                )
            )
            bullets = []

    def flush_table() -> None:
        nonlocal table_rows
        if table_rows:
            flow.append(make_table(table_rows, styles, rl))
            flow.append(rl["Spacer"](1, 5))
            table_rows = []

    for line in markdown_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()

        if stripped == '<div class="disclaimer">':
            flush_paragraph()
            flush_bullets()
            flush_table()
            in_disclaimer = True
            disclaimer_text = []
            continue
        if stripped == "</div>":
            in_disclaimer = False
            flow.append(rl["Paragraph"](clean_inline(" ".join(disclaimer_text)), styles["Disclaimer"]))
            continue
        if in_disclaimer:
            if stripped:
                disclaimer_text.append(stripped)
            continue

        if stripped.startswith("|") and stripped.endswith("|"):
            flush_paragraph()
            flush_bullets()
            if not is_separator(stripped):
                table_rows.append(split_table_row(stripped))
            continue

        flush_table()

        image_match = re.match(r"!\[[^\]]*\]\(([^)]+)\)", stripped)
        if image_match:
            flush_paragraph()
            flush_bullets()
            image_path = (markdown_path.parent / image_match.group(1)).resolve()
            if not image_path.exists():
                image_path = (base_dir / image_match.group(1)).resolve()
            if image_path.exists():
                img = rl["Image"](str(image_path))
                max_width = 170 * rl["mm"]
                max_height = 115 * rl["mm"]
                ratio = min(max_width / img.drawWidth, max_height / img.drawHeight)
                img.drawWidth *= ratio
                img.drawHeight *= ratio
                flow.append(rl["KeepTogether"]([img, rl["Spacer"](1, 6)]))
            continue

        if not stripped:
            flush_paragraph()
            flush_bullets()
            continue

        if stripped.startswith("# "):
            flush_paragraph()
            flush_bullets()
            flow.append(rl["Paragraph"](clean_inline(stripped[2:]), styles["Title2"]))
            continue
        if stripped.startswith("## "):
            flush_paragraph()
            flush_bullets()
            text = stripped[3:]
            if text in {"Source appendix"}:
                flow.append(rl["PageBreak"]())
            flow.append(rl["Paragraph"](clean_inline(text), styles["H1x"]))
            continue
        if stripped.startswith("### "):
            flush_paragraph()
            flush_bullets()
            flow.append(rl["Paragraph"](clean_inline(stripped[4:]), styles["H2x"]))
            continue
        if stripped.startswith("- "):
            flush_paragraph()
            bullets.append(stripped[2:])
            continue

        flush_bullets()
        paragraph.append(stripped.rstrip("  "))

    flush_paragraph()
    flush_bullets()
    flush_table()

    output_pdf.parent.mkdir(parents=True, exist_ok=True)
    doc.build(
        flow,
        onFirstPage=lambda canvas, doc: header_footer(canvas, doc, rl),
        onLaterPages=lambda canvas, doc: header_footer(canvas, doc, rl),
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Build a PDF report from Markdown using ReportLab.")
    parser.add_argument("--markdown", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--base-dir", default=".")
    args = parser.parse_args()
    build_pdf(Path(args.markdown), Path(args.output), Path(args.base_dir))
    print(f"Wrote PDF to {args.output}")


if __name__ == "__main__":
    main()
