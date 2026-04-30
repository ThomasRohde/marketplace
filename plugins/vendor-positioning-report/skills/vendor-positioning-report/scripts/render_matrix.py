#!/usr/bin/env python3
from __future__ import annotations

import argparse
import csv
import math
import statistics
from pathlib import Path


def read_results(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def score(row: dict[str, str], field: str) -> float:
    return float(row.get(field) or 0)


def confidence_alpha(confidence: str) -> float:
    return {"high": 0.95, "medium": 0.75, "low": 0.55}.get(confidence.lower(), 0.65)


def confidence_size(confidence: str) -> float:
    return {"high": 110, "medium": 85, "low": 65}.get(confidence.lower(), 75)


def thresholds(rows: list[dict[str, str]], method: str) -> tuple[float, float]:
    if method == "fixed_50":
        return 50.0, 50.0
    if method != "median":
        raise ValueError("--threshold-method must be median or fixed_50")
    if not rows:
        return 50.0, 50.0
    return (
        float(statistics.median(score(row, "execution_strength") for row in rows)),
        float(statistics.median(score(row, "strategic_direction_fit") for row in rows)),
    )


def score_window(values: list[float], threshold: float, axis_mode: str) -> tuple[float, float]:
    if axis_mode == "full":
        return 0.0, 100.0
    if not values:
        return 0.0, 100.0

    bounds = [*values, threshold]
    low = min(bounds)
    high = max(bounds)
    spread = max(high - low, 1.0)
    padding = max(2.0, spread * 0.10)
    lower = max(0.0, math.floor((low - padding) / 5.0) * 5.0)
    upper = min(100.0, math.ceil((high + padding) / 5.0) * 5.0)

    if upper - lower < 20.0:
        center = (upper + lower) / 2.0
        lower = max(0.0, center - 10.0)
        upper = min(100.0, center + 10.0)
    return lower, upper


def chart_label(row: dict[str, str]) -> str:
    label = (row.get("label") or row.get("short_label") or "").strip()
    if label:
        return label
    vendor = row.get("vendor", "").strip()
    replacements = {
        " Corporation": "",
        " Incorporated": "",
        " Inc.": "",
        " Ltd.": "",
        " Limited": "",
    }
    for needle, replacement in replacements.items():
        vendor = vendor.replace(needle, replacement)
    return vendor if len(vendor) <= 24 else f"{vendor[:21].rstrip()}..."


def render_matrix(
    scoring_csv: Path,
    output_png: Path,
    threshold_method: str,
    as_of_date: str,
    title: str,
    axis_mode: str,
) -> None:
    try:
        import matplotlib.pyplot as plt
    except ImportError as exc:  # pragma: no cover - dependency check
        raise SystemExit("matplotlib is required to render the matrix") from exc

    rows = read_results(scoring_csv)
    x_threshold, y_threshold = thresholds(rows, threshold_method)
    x_values = [score(row, "execution_strength") for row in rows]
    y_values = [score(row, "strategic_direction_fit") for row in rows]
    x_min, x_max = score_window(x_values, x_threshold, axis_mode)
    y_min, y_max = score_window(y_values, y_threshold, axis_mode)

    fig, ax = plt.subplots(figsize=(10, 7.2))
    fig.patch.set_facecolor("#ffffff")
    ax.set_facecolor("#f8fafc")

    ax.axvline(x_threshold, color="#64748b", linewidth=1.1)
    ax.axhline(y_threshold, color="#64748b", linewidth=1.1)
    ax.grid(color="#cbd5e1", linestyle="-", linewidth=0.5, alpha=0.55)

    for row in rows:
        x = score(row, "execution_strength")
        y = score(row, "strategic_direction_fit")
        confidence = row.get("confidence", "Medium")
        ax.scatter(
            x,
            y,
            s=confidence_size(confidence),
            color="#2563eb",
            alpha=confidence_alpha(confidence),
            edgecolors="#0f172a",
            linewidths=0.6,
        )
        ax.annotate(
            chart_label(row),
            (x, y),
            textcoords="offset points",
            xytext=(6, 5),
            fontsize=8.5,
            color="#0f172a",
            bbox={"boxstyle": "round,pad=0.16", "fc": "#f8fafc", "ec": "none", "alpha": 0.78},
        )

    x_left = (x_min + x_threshold) / 2.0
    x_right = (x_threshold + x_max) / 2.0
    y_top = y_max - ((y_max - y_min) * 0.04)
    y_bottom = y_min + ((y_max - y_min) * 0.04)

    ax.text(x_right, y_top, "Strategic Leaders", ha="center", va="center", fontsize=10, color="#334155")
    ax.text(x_left, y_top, "Innovation Bets", ha="center", va="center", fontsize=10, color="#334155")
    ax.text(x_right, y_bottom, "Execution Anchors", ha="center", va="center", fontsize=10, color="#334155")
    ax.text(x_left, y_bottom, "Specialist Plays", ha="center", va="center", fontsize=10, color="#334155")

    ax.set_xlim(x_min, x_max)
    ax.set_ylim(y_min, y_max)
    ax.set_xlabel("Execution Strength", fontsize=11)
    ax.set_ylabel("Strategic Direction Fit", fontsize=11)
    ax.set_title(title, fontsize=15, pad=14)

    note = (
        f"Directional scoring based on evidence available as of {as_of_date}. "
        "Axes show observed 0-100 scores unless full-axis mode is selected; marker opacity/size reflects confidence."
    )
    fig.text(0.5, 0.02, note, ha="center", fontsize=8.5, color="#475569")

    output_png.parent.mkdir(parents=True, exist_ok=True)
    fig.tight_layout(rect=(0.03, 0.05, 0.98, 0.96))
    fig.savefig(output_png, dpi=200)
    plt.close(fig)


def main() -> None:
    parser = argparse.ArgumentParser(description="Render an independent vendor positioning matrix.")
    parser.add_argument("--scoring", required=True, help="Path to data/scoring_results.csv")
    parser.add_argument("--output", required=True, help="Output PNG path")
    parser.add_argument("--threshold-method", default="median", choices=["median", "fixed_50"])
    parser.add_argument("--as-of-date", required=True)
    parser.add_argument("--title", default="Independent Vendor Positioning Matrix")
    parser.add_argument(
        "--axis-mode",
        default="observed",
        choices=["observed", "full"],
        help="Use observed to zoom around included vendors, or full for a fixed 0-100 viewport.",
    )
    args = parser.parse_args()

    render_matrix(
        scoring_csv=Path(args.scoring),
        output_png=Path(args.output),
        threshold_method=args.threshold_method,
        as_of_date=args.as_of_date,
        title=args.title,
        axis_mode=args.axis_mode,
    )
    print(f"Wrote matrix to {args.output}")


if __name__ == "__main__":
    main()
