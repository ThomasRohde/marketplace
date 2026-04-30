# Templates

Use this reference when writing report files by hand or checking the scaffolded output.

## AGENTS.md

```markdown
# AGENTS.md - Independent Vendor Positioning Reports

## Mission

Create independent, evidence-based vendor evaluation reports for internal enterprise architecture and procurement use. The reports may use a two-axis positioning matrix, but must not copy Gartner Magic Quadrant reports, graphics, language, taxonomy, or trade dress.

## Hard guardrails

- Do not call the report a Magic Quadrant.
- Do not use Gartner branding, Gartner chart styling, or Gartner quadrant names as the report's primary labels.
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
4. Collect evidence into `data/source_ledger.csv`.
5. Score vendors using `methodology/scoring_model.yaml`.
6. Render an original two-axis matrix; disclose observed-axis zoom when used.
7. Build Markdown plus the requested final target: PDF, Microsoft Word DOCX, or both.
8. For PDF, use ReportLab fallback if WeasyPrint is unavailable. For Word, build DOCX from rendered Markdown and verify the package.
9. Verify output layout, citations, scoring, and legal/IP guardrails. Keep render-check PNGs outside `outputs/final`.
```

## Market Definition

```markdown
## Market definition

For this report, **<Market Name>** means <definition>.

A provider is in scope when it offers all of the following:

- <Mandatory capability 1>
- <Mandatory capability 2>
- <Mandatory capability 3>
- <Enterprise support expectation>
- <Commercial availability expectation>

The report excludes:

- <Excluded category>
- <Excluded deployment/product type>
- <Services-only providers unless ...>

This market matters to a large EU bank because <reason>.

Research cut-off date: <YYYY-MM-DD>.
```

## Vendor Factsheet

```markdown
# <Vendor Name> factsheet

## Product and company basics

- Company legal name:
- Product/service evaluated:
- Headquarters:
- Ownership/public listing:
- Target customer segments:
- Deployment models:
- Primary geographies:
- Report research date range:

## Evidence summary

| Topic | Finding | Source IDs | Confidence |
|---|---|---|---|
| Product capability | <finding> | S001, S002 | High |
| Security | <finding> | S003 | Medium |
| Customer evidence | <finding> | S004 | Low |

## Capability notes

### Core product capability

Evidence:

- <fact> [S001]

Assessment:

- <analyst judgment based on evidence>

## Evidence gaps

- <gap>

## Draft scoring notes

- Execution Strength: <0-100 provisional>
- Strategic Direction Fit: <0-100 provisional>
- Confidence: High/Medium/Low
```

## Disclaimer

Include this in every report:

```text
This report is independent internal research. It is not affiliated with, endorsed by, or derived from Gartner, Inc. Gartner and Magic Quadrant are trademarks of Gartner, Inc. and/or its affiliates. This report does not reproduce Gartner research or graphics.
```

## Review Checklist

```markdown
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
```

## RFI Question Bank

Tailor questions from these areas:

- Product and architecture: mandatory capabilities, APIs, deployment models, identity integration, observability, audit logs.
- Security and resilience: certifications, assurance reports, encryption, vulnerability management, incident response, RTO/RPO, tenant isolation.
- Data protection and sovereignty: storage, processing, replication, subprocessors, regional restriction, deletion, telemetry treatment.
- Operations and support: support tiers, SLAs, escalation, release management, customer notification, roadmap governance.
- Commercial and exit: pricing model, contract terms, audit rights, subcontractor changes, incident notification, exit support, export and portability.
