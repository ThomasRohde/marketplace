# Report Workflow

Use this reference when creating or updating an independent vendor positioning report package.

## Repository Structure

Recommended structure:

```text
vendor-positioning-report/
  AGENTS.md
  report_config.yaml
  methodology/
    scoring_model.yaml
    inclusion_criteria.md
    source_policy.md
    reviewer_checklist.md
  data/
    vendors.yaml
    vendor_factsheets/
      vendor_slug.md
    source_ledger.csv
    scoring_evidence.csv
    scoring_results.csv
  templates/
    report_template.md.j2
    vendor_profile.md.j2
    methodology_appendix.md.j2
    report.css
  scripts/
    score_vendors.py
    render_matrix.py
    build_report.py
    build_pdf_reportlab.py
    verify_pdf.py
  outputs/
    draft/
    final/
  archive/
    previous_runs/
```

Minimum viable package:

```text
AGENTS.md
report_config.yaml
data/vendors.yaml
data/source_ledger.csv
data/scoring_evidence.csv
scripts/score_vendors.py
scripts/render_matrix.py
scripts/build_report.py
outputs/final/<report-name>.pdf
```

## Workflow

1. Read `report_config.yaml`.
2. Confirm market definition, buyer profile, geography, time horizon, and use cases.
3. Write the market definition before scoring anything.
4. Build a vendor longlist from public sources and internal input.
5. Apply inclusion and exclusion criteria transparently.
6. Record evidence in `data/source_ledger.csv`.
7. Create vendor factsheets with citations.
8. Score vendors using `methodology/scoring_model.yaml`.
9. Render an original two-axis matrix. Use observed-axis zoom for readable vendor comparison unless the report explicitly needs a fixed 0-100 benchmark view.
10. Write the Markdown report.
11. Build the PDF and verify rendered pages. If WeasyPrint cannot run because native dependencies are unavailable, build Markdown/HTML first and then use the ReportLab fallback script.
12. Deliver final PDF, Markdown, matrix PNG, source ledger, scoring results, and review checklist.

## Market Definition Requirements

Answer these questions before vendor scoring:

1. What buyer problem does this category solve?
2. What capabilities are mandatory for a provider to belong in the category?
3. Which adjacent categories are excluded?
4. Which deployment models are in scope?
5. Which buyer segments are in scope?
6. Which geographies are in scope?
7. Why is the market strategically relevant now?
8. What are the top three enterprise architecture implications?
9. What are the top three risk/procurement implications?
10. What is the research cut-off date?

## Default Inclusion Criteria

Use or adapt these criteria:

- Commercial availability: product or service is generally available.
- Enterprise support: provider offers enterprise-grade support, documentation, and commercial terms.
- Market relevance: provider is meaningfully active in the target market and geography.
- Functional fit: offering includes the mandatory capabilities in the market definition.
- Customer evidence: public customer proof point, credible review corpus, or internal reference exists.
- Regulated industry fit: provider can plausibly serve regulated enterprise environments.

List every excluded vendor in an appendix with a reason and evidence IDs.

## Deliverable Package

Expected final files:

```text
outputs/final/
  independent-vendor-positioning-matrix-<market>-<date>.pdf
  independent-vendor-positioning-matrix-<market>-<date>.md
  vendor-positioning-matrix-<market>-<date>.png
  source-ledger-<market>-<date>.csv
  scoring-results-<market>-<date>.csv
  review-checklist-<market>-<date>.md
```

Optional files:

```text
outputs/final/
  vendor-factsheets.zip
  rfi-question-bank.md
  executive-briefing-one-pager.pdf
  methodology-only.pdf
```

## Quality Gates

Evidence gate:

- Every included vendor has a factsheet.
- Every included vendor has at least one Tier 1 or Tier 2 source unless marked low confidence.
- Every non-obvious factual claim has a source ID.
- Vendor marketing claims are labeled.
- Competitor claims are not treated as neutral evidence.
- Review-site signals are not overweighted.
- Research cut-off date is visible.

Methodology gate:

- Market definition is explicit.
- Inclusion criteria are explicit.
- Excluded vendors are listed with reasons.
- Scoring dimensions and weights are published.
- Confidence levels are published.
- Threshold method is explained.
- Matrix axis viewport is explained when the chart is zoomed to observed scores.
- No forced distribution is used unless explicitly disclosed.

Legal/IP gate:

- Report is not titled Magic Quadrant.
- Gartner branding and chart graphics are not used.
- Analyst report language is not copied.
- Paywalled analyst content is not scraped or transformed.
- Disclaimer is included.
- Trademark references are descriptive only.

PDF gate:

- PDF renders without blank pages.
- Matrix page is legible.
- Tables are not clipped.
- Links work or source appendix shows URLs.
- Page numbers and confidentiality label are present.
- Markdown source and PDF are consistent.
- Rendered QA page PNGs are kept in `outputs/draft`, not mixed into `outputs/final`.

Decision usefulness gate:

- Executive summary has clear findings.
- Recommended actions are practical.
- Due-diligence questions are specific.
- Report does not imply top-right vendor is automatically correct.
- Use-case shortlist guidance is included.
- Evidence gaps are visible.
