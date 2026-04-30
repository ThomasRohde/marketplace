#!/usr/bin/env python3
from __future__ import annotations

import argparse
import csv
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


def render_matrix(
    scoring_csv: Path,
    output_png: Path,
    threshold_method: str,
    as_of_date: str,
    title: str,
) -> None:
    try:
        import matplotlib.pyplot as plt
    except ImportError as exc:  # pragma: no cover - dependency check
        raise SystemExit("matplotlib is required to render the matrix") from exc

    rows = read_results(scoring_csv)
    x_threshold, y_threshold = thresholds(rows, threshold_method)

    fig, ax = plt.subplots(figsize=(10, 7.2))
    fig.patch.set_facecolor("#ffffff")
    ax.set_facecolor("#f8fafc")

    ax.axvline(x_threshold, color="#64748b", linewidth=1.1)
    ax.axhline(y_threshold, color="#64748b", linewidth=1.1)
    ax.grid(color="#cbd5e1", linestyle="-", linewidth=0.5, alpha=0.55)

    for row in rows:
        vendor = row.get("vendor", "").strip()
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
            vendor,
            (x, y),
            textcoords="offset points",
            xytext=(6, 5),
            fontsize=8.5,
            color="#0f172a",
        )

    ax.text(75, 96, "Strategic Leaders", ha="center", va="center", fontsize=10, color="#334155")
    ax.text(25, 96, "Innovation Bets", ha="center", va="center", fontsize=10, color="#334155")
    ax.text(75, 4, "Execution Anchors", ha="center", va="center", fontsize=10, color="#334155")
    ax.text(25, 4, "Specialist Plays", ha="center", va="center", fontsize=10, color="#334155")

    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.set_xlabel("Execution Strength", fontsize=11)
    ax.set_ylabel("Strategic Direction Fit", fontsize=11)
    ax.set_title(title, fontsize=15, pad=14)

    note = (
        f"Directional scoring based on evidence available as of {as_of_date}. "
        "Marker opacity/size reflects confidence."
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
    args = parser.parse_args()

    render_matrix(
        scoring_csv=Path(args.scoring),
        output_png=Path(args.output),
        threshold_method=args.threshold_method,
        as_of_date=args.as_of_date,
        title=args.title,
    )
    print(f"Wrote matrix to {args.output}")


if __name__ == "__main__":
    main()
