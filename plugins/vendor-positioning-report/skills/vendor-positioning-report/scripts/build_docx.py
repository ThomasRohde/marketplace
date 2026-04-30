#!/usr/bin/env python3
from __future__ import annotations

import argparse
import re
from pathlib import Path
from typing import Any


def require_docx() -> dict[str, Any]:
    try:
        from docx import Document
        from docx.enum.section import WD_SECTION
        from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
        from docx.oxml import OxmlElement
        from docx.oxml.ns import qn
        from docx.shared import Inches, Pt, RGBColor
    except ImportError as exc:  # pragma: no cover - dependency check
        raise SystemExit("python-docx is required to build Microsoft Word output") from exc
    return {
        "Document": Document,
        "Inches": Inches,
        "OxmlElement": OxmlElement,
        "Pt": Pt,
        "RGBColor": RGBColor,
        "WD_CELL_VERTICAL_ALIGNMENT": WD_CELL_VERTICAL_ALIGNMENT,
        "WD_SECTION": WD_SECTION,
        "WD_TABLE_ALIGNMENT": WD_TABLE_ALIGNMENT,
        "qn": qn,
    }


def clean_inline(text: str) -> str:
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1 (\2)", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"\*\*(.*?)\*\*", r"\1", text)
    text = re.sub(r"<[^>]+>", "", text)
    return text.strip()


def split_table_row(line: str) -> list[str]:
    stripped = line.strip().strip("|")
    return [clean_inline(cell.strip()) for cell in stripped.split("|")]


def is_separator(row: str) -> bool:
    cells = split_table_row(row)
    return bool(cells) and all(re.fullmatch(r":?-{3,}:?", cell or "") for cell in cells)


def set_cell_shading(cell: Any, fill: str, docx_api: dict[str, Any]) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shading = docx_api["OxmlElement"]("w:shd")
    shading.set(docx_api["qn"]("w:fill"), fill)
    tc_pr.append(shading)


def set_cell_margins(cell: Any, docx_api: dict[str, Any], top: int = 90, bottom: int = 90, left: int = 90, right: int = 90) -> None:
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = docx_api["OxmlElement"]("w:tcMar")
        tc_pr.append(tc_mar)
    for margin_name, value in {"top": top, "bottom": bottom, "left": left, "right": right}.items():
        node = tc_mar.find(docx_api["qn"](f"w:{margin_name}"))
        if node is None:
            node = docx_api["OxmlElement"](f"w:{margin_name}")
            tc_mar.append(node)
        node.set(docx_api["qn"]("w:w"), str(value))
        node.set(docx_api["qn"]("w:type"), "dxa")


def set_repeat_header(row: Any, docx_api: dict[str, Any]) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = docx_api["OxmlElement"]("w:tblHeader")
    tbl_header.set(docx_api["qn"]("w:val"), "true")
    tr_pr.append(tbl_header)


def style_document(document: Any, docx_api: dict[str, Any]) -> None:
    section = document.sections[0]
    section.top_margin = docx_api["Inches"](0.75)
    section.bottom_margin = docx_api["Inches"](0.7)
    section.left_margin = docx_api["Inches"](0.75)
    section.right_margin = docx_api["Inches"](0.75)

    styles = document.styles
    styles["Normal"].font.name = "Arial"
    styles["Normal"].font.size = docx_api["Pt"](10)
    for style_name, size, color in [
        ("Title", 20, "111827"),
        ("Heading 1", 16, "1f2937"),
        ("Heading 2", 13, "374151"),
        ("Heading 3", 11, "374151"),
    ]:
        style = styles[style_name]
        style.font.name = "Arial"
        style.font.size = docx_api["Pt"](size)
        style.font.color.rgb = docx_api["RGBColor"].from_string(color)

    section.footer.paragraphs[0].text = "Internal research"


def add_table(document: Any, rows: list[list[str]], docx_api: dict[str, Any]) -> None:
    if not rows:
        return
    width = max(len(row) for row in rows)
    normalized = [row + [""] * (width - len(row)) for row in rows]
    table = document.add_table(rows=len(normalized), cols=width)
    table.style = "Table Grid"
    table.alignment = docx_api["WD_TABLE_ALIGNMENT"].CENTER

    for row_index, row in enumerate(normalized):
        for col_index, value in enumerate(row):
            cell = table.cell(row_index, col_index)
            cell.vertical_alignment = docx_api["WD_CELL_VERTICAL_ALIGNMENT"].CENTER
            set_cell_margins(cell, docx_api)
            cell.text = value
            for paragraph in cell.paragraphs:
                for run in paragraph.runs:
                    run.font.name = "Arial"
                    run.font.size = docx_api["Pt"](8 if width >= 5 else 9)
                    if row_index == 0:
                        run.bold = True
            if row_index == 0:
                set_cell_shading(cell, "E5E7EB", docx_api)
    set_repeat_header(table.rows[0], docx_api)
    document.add_paragraph()


def resolve_image(path_text: str, markdown_path: Path, base_dir: Path) -> Path | None:
    candidates = [
        (markdown_path.parent / path_text).resolve(),
        (base_dir / path_text).resolve(),
        Path(path_text).resolve(),
    ]
    for candidate in candidates:
        if candidate.exists():
            return candidate
    return None


def add_image(document: Any, image_path: Path, docx_api: dict[str, Any]) -> None:
    document.add_picture(str(image_path), width=docx_api["Inches"](6.7))
    last_paragraph = document.paragraphs[-1]
    last_paragraph.alignment = 1


def build_docx(markdown_path: Path, output_docx: Path, base_dir: Path) -> None:
    docx_api = require_docx()
    document = docx_api["Document"]()
    style_document(document, docx_api)

    paragraph_lines: list[str] = []
    bullet_lines: list[str] = []
    table_rows: list[list[str]] = []
    in_disclaimer = False
    disclaimer_lines: list[str] = []

    def flush_paragraph() -> None:
        nonlocal paragraph_lines
        if paragraph_lines:
            document.add_paragraph(clean_inline(" ".join(paragraph_lines)))
            paragraph_lines = []

    def flush_bullets() -> None:
        nonlocal bullet_lines
        for item in bullet_lines:
            document.add_paragraph(clean_inline(item), style="List Bullet")
        bullet_lines = []

    def flush_table() -> None:
        nonlocal table_rows
        if table_rows:
            add_table(document, table_rows, docx_api)
            table_rows = []

    for line in markdown_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()

        if stripped == '<div class="disclaimer">':
            flush_paragraph()
            flush_bullets()
            flush_table()
            in_disclaimer = True
            disclaimer_lines = []
            continue
        if stripped == "</div>":
            in_disclaimer = False
            paragraph = document.add_paragraph(clean_inline(" ".join(disclaimer_lines)))
            paragraph.style = document.styles["Intense Quote"]
            continue
        if in_disclaimer:
            if stripped:
                disclaimer_lines.append(stripped)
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
            image_path = resolve_image(image_match.group(1), markdown_path, base_dir)
            if image_path:
                add_image(document, image_path, docx_api)
            continue

        if not stripped:
            flush_paragraph()
            flush_bullets()
            continue

        if stripped.startswith("# "):
            flush_paragraph()
            flush_bullets()
            document.add_paragraph(clean_inline(stripped[2:]), style="Title")
            continue
        if stripped.startswith("## "):
            flush_paragraph()
            flush_bullets()
            text = clean_inline(stripped[3:])
            if text in {"Source appendix"}:
                document.add_section(docx_api["WD_SECTION"].NEW_PAGE)
            document.add_heading(text, level=1)
            continue
        if stripped.startswith("### "):
            flush_paragraph()
            flush_bullets()
            document.add_heading(clean_inline(stripped[4:]), level=2)
            continue
        if stripped.startswith("#### "):
            flush_paragraph()
            flush_bullets()
            document.add_heading(clean_inline(stripped[5:]), level=3)
            continue
        if stripped.startswith("- "):
            flush_paragraph()
            bullet_lines.append(stripped[2:])
            continue

        flush_bullets()
        paragraph_lines.append(stripped.rstrip("  "))

    flush_paragraph()
    flush_bullets()
    flush_table()

    output_docx.parent.mkdir(parents=True, exist_ok=True)
    document.save(output_docx)


def main() -> None:
    parser = argparse.ArgumentParser(description="Build a Microsoft Word DOCX report from rendered Markdown.")
    parser.add_argument("--markdown", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--base-dir", default=".")
    args = parser.parse_args()
    build_docx(Path(args.markdown), Path(args.output), Path(args.base_dir))
    print(f"Wrote DOCX to {args.output}")


if __name__ == "__main__":
    main()
