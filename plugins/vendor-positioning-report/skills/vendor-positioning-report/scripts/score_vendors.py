#!/usr/bin/env python3
from __future__ import annotations

import argparse
import csv
import statistics
from collections import defaultdict
from pathlib import Path
from typing import Any

try:
    import yaml
except ImportError:  # pragma: no cover - optional dependency
    yaml = None


DEFAULT_WEIGHTS: dict[str, dict[str, float]] = {
    "execution_strength": {
        "product_functionality": 18,
        "enterprise_architecture_fit": 14,
        "security_compliance_resilience": 18,
        "implementation_operations_support": 14,
        "customer_market_evidence": 14,
        "commercial_contractual_maturity": 12,
        "ecosystem_integrations": 10,
    },
    "strategic_direction_fit": {
        "roadmap_product_strategy": 18,
        "regulated_industry_alignment": 18,
        "innovation_architecture_trajectory": 14,
        "openness_portability_exit": 14,
        "data_residency_sovereignty_fit": 12,
        "financial_organizational_durability": 12,
        "buyer_use_case_alignment": 12,
    },
}

EVIDENCE_MODIFIERS = {
    "high": 1.00,
    "medium": 0.85,
    "low": 0.70,
    "none": 0.00,
    "no evidence": 0.00,
    "no_evidence": 0.00,
}

QUADRANTS = {
    (True, True): "Strategic Leaders",
    (False, True): "Innovation Bets",
    (True, False): "Execution Anchors",
    (False, False): "Specialist Plays",
}


def load_yaml(path: Path) -> dict[str, Any]:
    if not path.exists() or yaml is None:
        return {}
    with path.open("r", encoding="utf-8") as handle:
        data = yaml.safe_load(handle) or {}
    return data if isinstance(data, dict) else {}


def load_weights(model_path: Path) -> dict[str, dict[str, float]]:
    model = load_yaml(model_path)
    axes = model.get("axes", {})
    weights: dict[str, dict[str, float]] = defaultdict(dict)

    if isinstance(axes, dict):
        for axis_name, axis_config in axes.items():
            if not isinstance(axis_config, dict):
                continue
            dimensions = axis_config.get("dimensions", {})
            if isinstance(dimensions, dict):
                for dimension_name, dimension_config in dimensions.items():
                    if isinstance(dimension_config, dict):
                        value = dimension_config.get("weight", 0)
                    else:
                        value = dimension_config
                    try:
                        weights[str(axis_name)][str(dimension_name)] = float(value)
                    except (TypeError, ValueError):
                        pass

    return {axis: dict(dims) for axis, dims in weights.items()} or DEFAULT_WEIGHTS


def read_rows(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def parse_float(value: str | None, default: float = 0.0) -> float:
    if value is None or value == "":
        return default
    return float(value)


def evidence_modifier(value: str | None) -> float:
    key = (value or "none").strip().lower()
    if key not in EVIDENCE_MODIFIERS:
        raise ValueError(f"Unknown evidence_strength value: {value!r}")
    return EVIDENCE_MODIFIERS[key]


def score_rows(
    rows: list[dict[str, str]],
    weights: dict[str, dict[str, float]],
) -> dict[str, dict[str, Any]]:
    vendor_axis_totals: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    vendor_axis_weights: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    vendor_confidence_totals: dict[str, float] = defaultdict(float)
    vendor_confidence_weights: dict[str, float] = defaultdict(float)
    vendor_sources: dict[str, set[str]] = defaultdict(set)
    vendor_notes: dict[str, list[str]] = defaultdict(list)

    for index, row in enumerate(rows, start=2):
        vendor = (row.get("vendor") or "").strip()
        axis = (row.get("axis") or "").strip()
        dimension = (row.get("dimension") or "").strip()
        if not vendor or not axis or not dimension:
            continue

        raw_score = parse_float(row.get("raw_score"))
        if raw_score < 0 or raw_score > 5:
            raise ValueError(f"raw_score must be 0-5 at CSV line {index}: {raw_score}")

        evidence = evidence_modifier(row.get("evidence_strength"))
        recency = parse_float(row.get("recency_modifier"), 1.0)
        if recency < 0 or recency > 1:
            raise ValueError(f"recency_modifier must be 0-1 at CSV line {index}: {recency}")

        explicit_weight = row.get("weight")
        weight = parse_float(explicit_weight, 0.0) if explicit_weight else 0.0
        if weight == 0:
            weight = weights.get(axis, {}).get(dimension, 0.0)
        if weight <= 0:
            raise ValueError(
                f"No weight found for axis={axis!r}, dimension={dimension!r} at line {index}"
            )

        dimension_score = raw_score * evidence * recency
        vendor_axis_totals[vendor][axis] += weight * dimension_score / 5.0
        vendor_axis_weights[vendor][axis] += weight
        vendor_confidence_totals[vendor] += weight * evidence * recency
        vendor_confidence_weights[vendor] += weight

        for source_id in (row.get("source_ids") or "").replace(",", ";").split(";"):
            source_id = source_id.strip()
            if source_id:
                vendor_sources[vendor].add(source_id)
        note = (row.get("analyst_note") or "").strip()
        if note:
            vendor_notes[vendor].append(f"{dimension}: {note}")

    results: dict[str, dict[str, Any]] = {}
    for vendor, axis_totals in vendor_axis_totals.items():
        execution = normalized_axis_score(axis_totals, vendor_axis_weights[vendor], "execution_strength")
        strategy = normalized_axis_score(axis_totals, vendor_axis_weights[vendor], "strategic_direction_fit")
        confidence_score = 0.0
        if vendor_confidence_weights[vendor]:
            confidence_score = vendor_confidence_totals[vendor] / vendor_confidence_weights[vendor]
        results[vendor] = {
            "execution_strength": execution,
            "strategic_direction_fit": strategy,
            "confidence_score": confidence_score,
            "confidence": confidence_label(confidence_score),
            "source_ids": ";".join(sorted(vendor_sources[vendor])),
            "notes": " | ".join(vendor_notes[vendor][:5]),
        }
    return results


def normalized_axis_score(
    axis_totals: dict[str, float],
    axis_weights: dict[str, float],
    axis: str,
) -> float:
    total_weight = axis_weights.get(axis, 0.0)
    if not total_weight:
        return 0.0
    return round(axis_totals.get(axis, 0.0) * 100.0 / total_weight, 1)


def confidence_label(score: float) -> str:
    if score >= 0.85:
        return "High"
    if score >= 0.65:
        return "Medium"
    return "Low"


def classify_quadrants(
    results: dict[str, dict[str, Any]],
    threshold_method: str,
) -> tuple[float, float]:
    x_values = [item["execution_strength"] for item in results.values()]
    y_values = [item["strategic_direction_fit"] for item in results.values()]
    if threshold_method == "median" and x_values and y_values:
        x_threshold = statistics.median(x_values)
        y_threshold = statistics.median(y_values)
    elif threshold_method == "fixed_50":
        x_threshold = 50.0
        y_threshold = 50.0
    else:
        raise ValueError("--threshold-method must be median or fixed_50")

    for row in results.values():
        row["quadrant"] = QUADRANTS[
            (
                row["execution_strength"] >= x_threshold,
                row["strategic_direction_fit"] >= y_threshold,
            )
        ]
    return float(x_threshold), float(y_threshold)


def write_results(path: Path, results: dict[str, dict[str, Any]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fields = [
        "vendor",
        "execution_strength",
        "strategic_direction_fit",
        "confidence",
        "confidence_score",
        "quadrant",
        "source_ids",
        "notes",
    ]
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        for vendor in sorted(results):
            row = {"vendor": vendor, **results[vendor]}
            row["confidence_score"] = round(float(row["confidence_score"]), 2)
            writer.writerow(row)


def main() -> None:
    parser = argparse.ArgumentParser(description="Score vendor positioning evidence.")
    parser.add_argument("--evidence", required=True, help="Path to data/scoring_evidence.csv")
    parser.add_argument("--model", default="methodology/scoring_model.yaml")
    parser.add_argument("--output", required=True, help="Path for data/scoring_results.csv")
    parser.add_argument("--threshold-method", default="median", choices=["median", "fixed_50"])
    args = parser.parse_args()

    weights = load_weights(Path(args.model))
    rows = read_rows(Path(args.evidence))
    results = score_rows(rows, weights)
    x_threshold, y_threshold = classify_quadrants(results, args.threshold_method)
    write_results(Path(args.output), results)
    print(f"Wrote {len(results)} vendor scores to {args.output}")
    print(f"Thresholds: execution_strength={x_threshold:.1f}, strategic_direction_fit={y_threshold:.1f}")


if __name__ == "__main__":
    main()
