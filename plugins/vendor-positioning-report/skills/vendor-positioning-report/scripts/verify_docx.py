#!/usr/bin/env python3
from __future__ import annotations

import argparse
import re
import zipfile
from pathlib import Path
from xml.etree import ElementTree


NAMESPACES = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def verify_docx(docx_path: Path, require_image: bool = False) -> list[str]:
    issues: list[str] = []
    if not docx_path.exists():
        return [f"Missing DOCX: {docx_path}"]
    if docx_path.stat().st_size == 0:
        return [f"DOCX is empty: {docx_path}"]
    if docx_path.suffix.lower() != ".docx":
        issues.append("Output path does not use .docx extension")

    try:
        with zipfile.ZipFile(docx_path) as package:
            names = set(package.namelist())
            for required in {"[Content_Types].xml", "word/document.xml"}:
                if required not in names:
                    issues.append(f"Missing DOCX part: {required}")
            if "word/document.xml" in names:
                document_xml = package.read("word/document.xml")
                root = ElementTree.fromstring(document_xml)
                text = "".join(node.text or "" for node in root.findall(".//w:t", NAMESPACES))
                if not re.search(r"\w", text):
                    issues.append("DOCX has no extractable document text")
            if require_image and not any(name.startswith("word/media/") for name in names):
                issues.append("DOCX has no embedded images")
    except zipfile.BadZipFile:
        issues.append("DOCX is not a valid ZIP package")
    except ElementTree.ParseError as exc:
        issues.append(f"DOCX document XML could not be parsed: {exc}")

    return issues


def main() -> None:
    parser = argparse.ArgumentParser(description="Verify a generated Microsoft Word DOCX report.")
    parser.add_argument("--docx", required=True)
    parser.add_argument("--require-image", action="store_true")
    args = parser.parse_args()

    issues = verify_docx(Path(args.docx), require_image=args.require_image)
    if issues:
        print("DOCX verification issues:")
        for issue in issues:
            print(f"- {issue}")
        raise SystemExit(1)
    print("DOCX verification passed")


if __name__ == "__main__":
    main()
