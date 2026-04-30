#!/usr/bin/env python3
from __future__ import annotations

import argparse
import csv
import html
from pathlib import Path
from typing import Any


def load_yaml(path: Path) -> dict[str, Any]:
    try:
        import yaml
    except ImportError as exc:  # pragma: no cover - dependency check
        raise SystemExit("PyYAML is required to read report_config.yaml") from exc
    with path.open("r", encoding="utf-8") as handle:
        data = yaml.safe_load(handle) or {}
    return data if isinstance(data, dict) else {}


def load_csv(path: Path) -> list[dict[str, str]]:
    if not path.exists():
        return []
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def build_markdown(config_path: Path, template_dir: Path, output_md: Path) -> None:
    try:
        from jinja2 import Environment, FileSystemLoader, StrictUndefined
    except ImportError as exc:  # pragma: no cover - dependency check
        raise SystemExit("jinja2 is required to render the Markdown template") from exc

    config = load_yaml(config_path)
    base_dir = config_path.parent
    context = {
        "config": config,
        "source_ledger": load_csv(base_dir / "data" / "source_ledger.csv"),
        "scoring_results": load_csv(base_dir / "data" / "scoring_results.csv"),
    }
    env = Environment(
        loader=FileSystemLoader(str(template_dir)),
        undefined=StrictUndefined,
        autoescape=False,
        trim_blocks=True,
        lstrip_blocks=True,
    )
    template = env.get_template("report_template.md.j2")
    rendered = template.render(**context)
    output_md.parent.mkdir(parents=True, exist_ok=True)
    output_md.write_text(rendered, encoding="utf-8")


def markdown_to_html(md_text: str) -> str:
    try:
        import markdown
    except ImportError:
        body = "\n".join(
            f"<p>{html.escape(line)}</p>" if line.strip() else ""
            for line in md_text.splitlines()
        )
    else:
        body = markdown.markdown(md_text, extensions=["tables", "toc", "fenced_code"])
    return f"""<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Vendor positioning report</title>
</head>
<body>
{body}
</body>
</html>
"""


def write_pdf_or_html(md_path: Path, pdf_path: Path, css_path: Path | None) -> bool:
    md_text = md_path.read_text(encoding="utf-8")
    rendered_html = markdown_to_html(md_text)
    html_path = pdf_path.with_suffix(".html")
    html_path.parent.mkdir(parents=True, exist_ok=True)
    html_path.write_text(rendered_html, encoding="utf-8")

    try:
        from weasyprint import CSS, HTML
    except Exception as exc:  # pragma: no cover - environment dependent
        print(f"WeasyPrint is unavailable ({exc}); wrote HTML fallback to {html_path}")
        return False

    stylesheets = [CSS(filename=str(css_path))] if css_path and css_path.exists() else None
    try:
        HTML(string=rendered_html, base_url=str(md_path.parent)).write_pdf(
            str(pdf_path),
            stylesheets=stylesheets,
        )
    except Exception as exc:  # pragma: no cover - environment dependent
        print(f"WeasyPrint failed ({exc}); wrote HTML fallback to {html_path}")
        return False
    return True


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Markdown and optional PDF report outputs.")
    parser.add_argument("--config", required=True, help="Path to report_config.yaml")
    parser.add_argument("--template-dir", default="templates")
    parser.add_argument("--output-md", required=True)
    parser.add_argument("--output-pdf", default="", help="PDF output path. Defaults to outputs.pdf from report_config.yaml.")
    parser.add_argument("--css", default="templates/report.css")
    parser.add_argument("--skip-pdf", action="store_true")
    args = parser.parse_args()

    config_path = Path(args.config)
    template_dir = Path(args.template_dir)
    output_md = Path(args.output_md)

    build_markdown(config_path, template_dir, output_md)
    print(f"Wrote Markdown to {output_md}")

    if args.skip_pdf:
        return

    config = load_yaml(config_path)
    output_pdf_text = args.output_pdf or str((config.get("outputs") or {}).get("pdf") or "")
    if not output_pdf_text:
        raise SystemExit("--output-pdf is required unless --skip-pdf is set")
    output_pdf = Path(output_pdf_text)

    wrote_pdf = write_pdf_or_html(
        md_path=output_md,
        pdf_path=output_pdf,
        css_path=Path(args.css) if args.css else None,
    )
    if wrote_pdf:
        print(f"Wrote PDF to {output_pdf}")
    else:
        raise SystemExit(2)


if __name__ == "__main__":
    main()
