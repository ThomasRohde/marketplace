#!/usr/bin/env python3
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import shutil
import textwrap
from pathlib import Path


HELPER_SCRIPTS = [
    "score_vendors.py",
    "render_matrix.py",
    "build_report.py",
    "build_pdf_reportlab.py",
    "build_docx.py",
    "verify_pdf.py",
    "verify_docx.py",
]


def slugify(value: str) -> str:
    value = value.strip().lower()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    value = re.sub(r"-{2,}", "-", value).strip("-")
    return value or "market"


def q(value: str) -> str:
    return json.dumps(value)


def write_file(path: Path, content: str, force: bool) -> bool:
    if path.exists() and not force:
        print(f"skip existing: {path}")
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(textwrap.dedent(content).lstrip(), encoding="utf-8")
    print(f"wrote: {path}")
    return True


def copy_helper_scripts(target_scripts_dir: Path, force: bool) -> None:
    source_dir = Path(__file__).resolve().parent
    target_scripts_dir.mkdir(parents=True, exist_ok=True)
    for name in HELPER_SCRIPTS:
        source = source_dir / name
        target = target_scripts_dir / name
        if target.exists() and not force:
            print(f"skip existing: {target}")
            continue
        shutil.copy2(source, target)
        print(f"copied: {target}")


def yaml_list(items: list[str], indent: int = 4) -> str:
    prefix = " " * indent
    return "\n".join(f"{prefix}- {q(item)}" for item in items)


def report_config(
    market: str,
    market_slug: str,
    as_of_date: str,
    owner: str,
    buyer_profile: str,
    geography: list[str],
    target_format: str,
) -> str:
    pdf_name = f"independent-vendor-positioning-matrix-{market_slug}-{as_of_date}.pdf"
    docx_name = f"independent-vendor-positioning-matrix-{market_slug}-{as_of_date}.docx"
    md_name = f"independent-vendor-positioning-matrix-{market_slug}-{as_of_date}.md"
    png_name = f"vendor-positioning-matrix-{market_slug}-{as_of_date}.png"
    source_name = f"source-ledger-{market_slug}-{as_of_date}.csv"
    scoring_name = f"scoring-results-{market_slug}-{as_of_date}.csv"
    checklist_name = f"review-checklist-{market_slug}-{as_of_date}.md"
    lines = [
        "report:",
        f"  title: {q(f'Independent Vendor Positioning Matrix for {market}')}",
        '  subtitle: "Internal enterprise architecture research note"',
        '  version: "0.1-draft"',
        f"  date: {q(as_of_date)}",
        f"  owner: {q(owner)}",
        "  audience:",
        '    - "Enterprise Architecture"',
        '    - "Technology Strategy"',
        '    - "Procurement"',
        '    - "Risk"',
        '    - "Platform Owners"',
        '  confidentiality: "Internal"',
        "",
        "market:",
        f"  name: {q(market)}",
        '  short_description: "TODO: Define the buyer problem, mandatory capabilities, and excluded adjacent categories."',
        "  geography:",
    ]
    lines.extend(f"    - {q(item)}" for item in geography)
    lines.extend(
        [
            f"  buyer_profile: {q(buyer_profile)}",
            '  time_horizon: "12-36 months"',
            f"  as_of_date: {q(as_of_date)}",
            "  excluded_scope:",
            '    - "TODO: Adjacent product category"',
            '    - "Pure consulting services without a commercial product"',
            "",
            "use_cases:",
            '  - id: "uc1"',
            '    name: "Primary enterprise use case"',
            '    description: "TODO: Describe the primary buyer need."',
            '    priority: "high"',
            "",
            "matrix:",
            '  x_axis: "Execution Strength"',
            '  y_axis: "Strategic Direction Fit"',
            '  top_right_label: "Strategic Leaders"',
            '  top_left_label: "Innovation Bets"',
            '  bottom_right_label: "Execution Anchors"',
            '  bottom_left_label: "Specialist Plays"',
            '  threshold_method: "median"',
            '  axis_display: "observed"',
            "  show_confidence_bands: true",
            "",
            "outputs:",
            f"  target_format: {q(target_format)}",
            f"  markdown: {q(f'outputs/final/{md_name}')}",
            f"  pdf: {q(f'outputs/final/{pdf_name}')}",
            f"  docx: {q(f'outputs/final/{docx_name}')}",
            f"  matrix_png: {q(f'outputs/final/{png_name}')}",
            f"  source_ledger: {q(f'outputs/final/{source_name}')}",
            f"  scoring_results: {q(f'outputs/final/{scoring_name}')}",
            f"  review_checklist: {q(f'outputs/final/{checklist_name}')}",
        ]
    )
    return "\n".join(lines) + "\n"


AGENTS_MD = """
# AGENTS.md - Independent Vendor Positioning Reports

## Mission

Create independent, evidence-based vendor evaluation reports for internal enterprise architecture and procurement use. Reports may use a two-axis positioning matrix, but must not copy Gartner Magic Quadrant reports, graphics, language, taxonomy, or trade dress.

## Hard guardrails

- Do not call the report a Magic Quadrant.
- Do not use Gartner branding, Gartner chart styling, or Gartner quadrant names as primary labels.
- Do not reproduce Gartner text, report structure, inclusion criteria, vendor summaries, strengths, cautions, or images.
- Do not scrape paywalled content or bypass access controls.
- Do not infer facts without evidence. Use `No public evidence found` where evidence is missing.
- Every non-obvious factual claim must have a citation in the source ledger.
- Separate evidence from judgment.
- Use conservative language for low-confidence findings.

## Required workflow

1. Read `report_config.yaml`.
2. Confirm market definition, buyer profile, geography, time horizon, and use cases.
3. Define the market and inclusion criteria before scoring vendors.
4. Build a vendor longlist from public sources and internal input.
5. Apply inclusion and exclusion criteria transparently.
6. Collect evidence into `data/source_ledger.csv`.
7. Create vendor factsheets with citations.
8. Score vendors using `methodology/scoring_model.yaml`.
9. Render an original two-axis matrix using `scripts/render_matrix.py`; use observed-axis zoom for readability unless a fixed 0-100 benchmark view is required.
10. Build Markdown plus the requested final target from `outputs.target_format`: `pdf`, `docx`, or `both`.
11. For PDF, use `scripts/build_report.py`; if WeasyPrint is unavailable, use `scripts/build_pdf_reportlab.py`.
12. For Microsoft Word, use `scripts/build_docx.py` and verify with `scripts/verify_docx.py`; visually render/check the DOCX when document tooling is available.
13. Run the relevant verification script and fix layout, citation, or scoring issues; keep rendered QA pages in `outputs/draft`.
14. Produce final Markdown, matrix PNG, source ledger, scoring results, review checklist, and the selected PDF and/or DOCX target.

## Bank-specific checks

For EU financial-services use cases, include data residency, operational resilience, exit and portability, subcontractors, concentration risk, identity integration, audit logs, regulatory reporting support, business continuity, contractual transparency, and independent assurance evidence.
"""


SCORING_MODEL_YAML = """
axes:
  execution_strength:
    label: "Execution Strength"
    dimensions:
      product_functionality:
        weight: 18
        description: "Mandatory capability coverage and product maturity."
      enterprise_architecture_fit:
        weight: 14
        description: "Fit with target architecture, APIs, integration, and operating model."
      security_compliance_resilience:
        weight: 18
        description: "Security, compliance, resilience, assurance, and auditability."
      implementation_operations_support:
        weight: 14
        description: "Implementation maturity, support, documentation, SLAs, and operations."
      customer_market_evidence:
        weight: 14
        description: "Customer proof, enterprise adoption, and relevant market traction."
      commercial_contractual_maturity:
        weight: 12
        description: "Pricing transparency, contract maturity, procurement fit, and enterprise terms."
      ecosystem_integrations:
        weight: 10
        description: "Partner, marketplace, connector, and platform ecosystem strength."
  strategic_direction_fit:
    label: "Strategic Direction Fit"
    dimensions:
      roadmap_product_strategy:
        weight: 18
        description: "Roadmap clarity and product strategy fit."
      regulated_industry_alignment:
        weight: 18
        description: "Fit for regulated enterprise and financial-services requirements."
      innovation_architecture_trajectory:
        weight: 14
        description: "Credible innovation and architecture direction."
      openness_portability_exit:
        weight: 14
        description: "Portability, standards alignment, data export, and exit options."
      data_residency_sovereignty_fit:
        weight: 12
        description: "Data residency, sovereignty, and data-transfer fit."
      financial_organizational_durability:
        weight: 12
        description: "Provider durability, investment capacity, and organizational stability."
      buyer_use_case_alignment:
        weight: 12
        description: "Alignment to stated buyer use cases and time horizon."

score_scale:
  0: "No evidence or not available"
  1: "Weak capability; serious limitations; little enterprise proof"
  2: "Basic capability; usable but below enterprise expectations"
  3: "Adequate capability; meets common enterprise needs"
  4: "Strong capability; above average with credible proof"
  5: "Excellent capability; market-leading proof, breadth, and maturity"

evidence_strength_modifier:
  high: 1.00
  medium: 0.85
  low: 0.70
  none: 0.00

recency_modifier:
  "0-12 months": 1.00
  "13-24 months": 0.90
  "25-36 months": 0.75
  "older than 36 months": 0.60
  "undated": 0.70
"""


INCLUSION_CRITERIA_MD = """
# Inclusion criteria

Create criteria before final vendor selection.

| Criterion | Required | Description |
|---|---:|---|
| Commercial availability | Yes | Product or service is generally available, not vaporware or private beta. |
| Enterprise support | Yes | Provider offers enterprise-grade support, documentation, and commercial terms. |
| Market relevance | Yes | Provider is meaningfully active in the target market and geography. |
| Functional fit | Yes | Offering includes the mandatory capabilities in the market definition. |
| Customer evidence | No | At least one public customer proof point, credible review corpus, or internal reference exists. |
| Regulated industry fit | No | Provider can plausibly serve regulated enterprise environments. |

## Excluded vendors

| Vendor | Exclusion reason | Evidence |
|---|---|---|
| TODO | TODO | TODO |
"""


SOURCE_POLICY_MD = """
# Source policy

## Source tiers

Tier 1: official product documentation, API documentation, release notes, security and compliance documentation, certification registries, filings, regulator publications, internal contractual evidence, RFI/RFP answers, and hands-on evaluation results.

Tier 2: customer case studies, cloud marketplace listings, integration marketplace entries, pricing pages, open-source repositories, conference talks by vendor engineers, reputable technical blogs, and public roadmap statements.

Tier 3: technology media, peer review sites, community discussions, social media, and competitor comparisons.

Tier 3 sources can provide context but must not be the sole basis for high-impact scoring.

## Citation rule

Every non-obvious factual claim in the report must cite source IDs from `data/source_ledger.csv`, for example `[S014]`.
"""


REVIEWER_CHECKLIST_MD = """
# Reviewer checklist

## Evidence

- [ ] Every included vendor has a factsheet.
- [ ] Every included vendor has at least one Tier 1 or Tier 2 source unless marked low confidence.
- [ ] Every non-obvious factual claim has a source ID.
- [ ] Vendor marketing claims are labeled.
- [ ] Evidence gaps are clear.

## Methodology

- [ ] Market definition is explicit.
- [ ] Inclusion criteria are explicit.
- [ ] Excluded vendors are listed with reasons.
- [ ] Scoring dimensions and weights are published.
- [ ] Confidence levels are published.
- [ ] Threshold method is explained.

## Legal/IP

- [ ] Report is not titled Magic Quadrant.
- [ ] Gartner branding or copied graphics are not used.
- [ ] Analyst report language is not copied.
- [ ] No paywalled content is scraped or transformed.
- [ ] Disclaimer is included.

## Output package

- [ ] Output target matches the user request.
- [ ] PDF rendered and inspected, if requested.
- [ ] DOCX structurally verified and visually inspected, if requested.
- [ ] Matrix is legible.
- [ ] Tables are legible.
- [ ] Page numbers and confidentiality label are present.
- [ ] Final files are present.
"""


VENDORS_YAML = """
vendors:
  included:
    - name: "TODO Vendor"
      product: "TODO Product"
      slug: "todo-vendor"
      status: "candidate"
  excluded: []
"""


SOURCE_LEDGER_CSV = """
source_id,vendor,market,claim_type,claim_summary,url,title,publisher,author,published_date,accessed_date,source_tier,evidence_strength,notes
"""


SCORING_EVIDENCE_CSV = """
vendor,axis,dimension,raw_score,evidence_strength,recency_modifier,weight,source_ids,analyst_note
"""


REPORT_TEMPLATE = """
# {{ config.report.title }}

{{ config.report.subtitle }}

Version: {{ config.report.version }}
Date: {{ config.report.date }}
Confidentiality: {{ config.report.confidentiality }}

<div class="disclaimer">
This report is independent internal research. It is not affiliated with, endorsed by, or derived from Gartner, Inc. Gartner and Magic Quadrant are trademarks of Gartner, Inc. and/or its affiliates. This report does not reproduce Gartner research or graphics.
</div>

## Executive summary

TODO: Summarize the decision need, main findings, recommended actions, and critical evidence gaps.

## Market definition

For this report, **{{ config.market.name }}** means:

{{ config.market.short_description }}

Research cut-off date: {{ config.market.as_of_date }}.

## Scope and buyer context

- Buyer profile: {{ config.market.buyer_profile }}
- Geography: {{ config.market.geography | join(", ") }}
- Time horizon: {{ config.market.time_horizon }}

## Positioning matrix

![Vendor positioning matrix](./{{ config.outputs.matrix_png.split("/")[-1] }})

The matrix is directional. Scores are normalized to 0-100 from the documented scoring model. When the chart axes are zoomed to the observed score range, the report must say so explicitly; this improves readability without changing the underlying scores or thresholds. It should not be treated as an automatic vendor selection decision.

## Vendor scores

| Vendor | Execution Strength | Strategic Direction Fit | Confidence | Position |
|---|---:|---:|---|---|
{% for row in scoring_results -%}
| {{ row.vendor }} | {{ row.execution_strength }} | {{ row.strategic_direction_fit }} | {{ row.confidence }} | {{ row.quadrant }} |
{% endfor %}

## Vendor profiles

TODO: Add evidence, assessment, implication, confidence, and gaps for each included vendor.

## Due diligence questions

TODO: Tailor RFI/RFP questions to unresolved evidence gaps, security, resilience, data protection, support, commercial, and exit risks.

## Methodology

Scores use the dimensions and weights in `methodology/scoring_model.yaml`. Raw dimension scores use a 0-5 scale, then apply evidence-strength and recency modifiers before normalizing each axis to 0-100. Confidence is reported separately from score.

## Source appendix

| Source ID | Vendor | Claim | URL | Tier | Evidence |
|---|---|---|---|---:|---|
{% for source in source_ledger -%}
| {{ source.source_id }} | {{ source.vendor }} | {{ source.claim_summary }} | {{ source.url }} | {{ source.source_tier }} | {{ source.evidence_strength }} |
{% endfor %}
"""


VENDOR_PROFILE_TEMPLATE = """
# {{ vendor.name }} profile

## Evidence

TODO: Factual claims with source IDs.

## Assessment

TODO: Analyst judgment based on evidence.

## Implication

TODO: Decision implications for the buyer context.

## Evidence gaps

TODO: Missing evidence and RFI questions.
"""


METHODOLOGY_APPENDIX_TEMPLATE = """
# Methodology appendix

## Axes

- Execution Strength
- Strategic Direction Fit

## Scoring

Raw scores use a 0-5 scale and are modified by evidence strength and recency. Axis scores are normalized to 0-100.

## Confidence

Confidence is reported separately from score and should affect decision language and due-diligence priority.
"""


REPORT_CSS = """
@page {
  size: A4;
  margin: 20mm 16mm 18mm 16mm;
  @bottom-left { content: "Internal research"; font-size: 8pt; }
  @bottom-right { content: "Page " counter(page) " of " counter(pages); font-size: 8pt; }
}

body {
  font-family: Arial, Helvetica, sans-serif;
  font-size: 10.5pt;
  line-height: 1.45;
  color: #111827;
}

h1, h2, h3 {
  page-break-after: avoid;
}

h1 {
  font-size: 22pt;
}

h2 {
  font-size: 16pt;
  margin-top: 20pt;
}

h3 {
  font-size: 12.5pt;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin: 10pt 0;
  font-size: 8.5pt;
}

th, td {
  border: 0.5pt solid #999;
  padding: 4pt;
  vertical-align: top;
}

img {
  max-width: 100%;
}

.disclaimer {
  font-size: 8.5pt;
  border: 0.5pt solid #999;
  padding: 8pt;
}

.page-break {
  page-break-before: always;
}
"""


REVIEW_CHECKLIST_FINAL = """
# Review checklist

Report: <title>
Version: <version>
Date: <date>
Reviewer: <name>

## Evidence

- [ ] Source ledger reviewed
- [ ] Vendor factsheets reviewed
- [ ] Claims are cited
- [ ] Evidence gaps are clear

Notes:

## Scoring

- [ ] Scoring model applied consistently
- [ ] Outlier scores reviewed
- [ ] Low-confidence vendors marked
- [ ] Thresholds documented
- [ ] Matrix axis viewport documented

Notes:

## Legal/IP

- [ ] No Gartner branding or copied graphics
- [ ] No protected analyst report text copied
- [ ] Disclaimer included
- [ ] No paywalled content used improperly

Notes:

## Bank risk

- [ ] Security and compliance criteria included
- [ ] Operational resilience considered
- [ ] Data residency considered
- [ ] Exit and portability considered
- [ ] Third-party/concentration risk considered

Notes:

## Output package

- [ ] Output target matches the user request
- [ ] PDF rendered and inspected, if requested
- [ ] DOCX structurally verified and visually inspected, if requested
- [ ] Matrix legible
- [ ] Tables legible
- [ ] No broken layout
- [ ] Final files present
- [ ] Render-check PNGs kept outside `outputs/final`

Notes:

## Approval

Status: Draft / Approved / Approved with caveats / Rework required

Reviewer comments:
"""


def scaffold(args: argparse.Namespace) -> None:
    target = Path(args.target).resolve()
    market_slug = slugify(args.market)
    geography = [item.strip() for item in args.geography.split(",") if item.strip()]
    as_of_date = args.as_of_date or dt.date.today().isoformat()

    for directory in [
        "methodology",
        "data/vendor_factsheets",
        "templates",
        "scripts",
        "outputs/draft",
        "outputs/final",
        "archive/previous_runs",
    ]:
        (target / directory).mkdir(parents=True, exist_ok=True)

    write_file(target / "AGENTS.md", AGENTS_MD, args.force)
    write_file(
        target / "report_config.yaml",
        report_config(
            market=args.market,
            market_slug=market_slug,
            as_of_date=as_of_date,
            owner=args.owner,
            buyer_profile=args.buyer_profile,
            geography=geography,
            target_format=args.target_format,
        ),
        args.force,
    )
    write_file(target / "methodology" / "scoring_model.yaml", SCORING_MODEL_YAML, args.force)
    write_file(target / "methodology" / "inclusion_criteria.md", INCLUSION_CRITERIA_MD, args.force)
    write_file(target / "methodology" / "source_policy.md", SOURCE_POLICY_MD, args.force)
    write_file(target / "methodology" / "reviewer_checklist.md", REVIEWER_CHECKLIST_MD, args.force)
    write_file(target / "data" / "vendors.yaml", VENDORS_YAML, args.force)
    write_file(target / "data" / "source_ledger.csv", SOURCE_LEDGER_CSV, args.force)
    write_file(target / "data" / "scoring_evidence.csv", SCORING_EVIDENCE_CSV, args.force)
    write_file(target / "templates" / "report_template.md.j2", REPORT_TEMPLATE, args.force)
    write_file(target / "templates" / "vendor_profile.md.j2", VENDOR_PROFILE_TEMPLATE, args.force)
    write_file(target / "templates" / "methodology_appendix.md.j2", METHODOLOGY_APPENDIX_TEMPLATE, args.force)
    write_file(target / "templates" / "report.css", REPORT_CSS, args.force)
    write_file(target / "outputs" / "final" / f"review-checklist-{market_slug}-{as_of_date}.md", REVIEW_CHECKLIST_FINAL, args.force)
    copy_helper_scripts(target / "scripts", args.force)

    print()
    print("Next steps:")
    print("1. Define the market and inclusion criteria.")
    print("2. Populate data/source_ledger.csv and data/scoring_evidence.csv.")
    print("3. Set outputs.target_format to pdf, docx, or both.")
    print("4. Run scripts/score_vendors.py, scripts/render_matrix.py, and scripts/build_report.py.")
    print("5. For PDF fallback, run scripts/build_pdf_reportlab.py against the rendered Markdown.")
    print("6. For Word output, run scripts/build_docx.py and scripts/verify_docx.py.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Scaffold an independent vendor positioning report package.")
    parser.add_argument("--target", default=".", help="Target report repository directory")
    parser.add_argument("--market", required=True, help="Market name")
    parser.add_argument("--as-of-date", default="", help="Research cut-off date, YYYY-MM-DD")
    parser.add_argument("--owner", default="Enterprise Architecture")
    parser.add_argument("--buyer-profile", default="Large regulated financial institution")
    parser.add_argument("--geography", default="EU,UK,Global vendors with EU support")
    parser.add_argument("--target-format", default="pdf", choices=["pdf", "docx", "both"])
    parser.add_argument("--force", action="store_true", help="Overwrite existing files")
    args = parser.parse_args()
    scaffold(args)


if __name__ == "__main__":
    main()
