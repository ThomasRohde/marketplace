# Scoring Model

Use this reference when designing or applying the scoring model.

## Design Principles

The scoring model must be transparent, repeatable, evidence-based, adjustable to buyer context, resistant to vendor marketing hype, and explicit about uncertainty.

Do not force vendors into a pleasing visual distribution. If all vendors are weak, the scores should show that. If many vendors are strong, clustering is acceptable in the scoring results.

For the matrix image, it is acceptable to zoom the X/Y display axes to the observed score range so the selected vendors can be compared clearly across the 2-by-2. This is a visualization choice only: do not change raw scores, normalized 0-100 scores, thresholds, or quadrant assignments to fill space. Disclose the viewport in the chart note or report text.

## Default Axes

Use these standard axes unless the buyer context calls for a better pair:

- `Execution Strength`: current product maturity, implementation evidence, security/compliance maturity, support, ecosystem, operations, customer proof.
- `Strategic Direction Fit`: alignment with the buyer's target architecture, roadmap, innovation, openness, financial/company durability, regulated-industry fit, and exit posture.

## Raw Score Scale

```text
0 = No evidence or not available
1 = Weak capability; serious limitations; little enterprise proof
2 = Basic capability; usable but below enterprise expectations
3 = Adequate capability; meets common enterprise needs
4 = Strong capability; above average with credible proof
5 = Excellent capability; market-leading proof, breadth, and maturity
```

## Modifiers

Evidence strength modifier:

```text
High evidence = 1.00
Medium evidence = 0.85
Low evidence = 0.70
No evidence = 0.00 for factual capability claims
```

Recency modifier:

```text
0-12 months old = 1.00
13-24 months old = 0.90
25-36 months old = 0.75
Older than 36 months = 0.60 unless still clearly current documentation
Undated source = 0.70 unless official current documentation
```

Final dimension score:

```text
dimension_score = raw_score * evidence_strength_modifier * recency_modifier
```

Axis score:

```text
axis_score = sum(weight * dimension_score / 5) for all dimensions
```

Normalize each axis to 0-100.

## CSV Schema

`data/scoring_evidence.csv`:

```csv
vendor,axis,dimension,raw_score,evidence_strength,recency_modifier,weight,source_ids,analyst_note
```

`data/scoring_results.csv`:

```csv
vendor,execution_strength,strategic_direction_fit,confidence,confidence_score,quadrant,notes
```

## Confidence

Keep confidence separate from score:

- High confidence: several Tier 1 or Tier 2 sources support the important dimensions.
- Medium confidence: evidence covers the main dimensions but has gaps, older dates, or vendor-heavy sources.
- Low confidence: limited public evidence, heavy reliance on weak sources, or important unresolved contradictions.

Confidence should affect wording and due-diligence questions. It should not hide vendors from the matrix unless the inclusion criteria fail.

## Default Dimensions

Execution Strength:

- product_functionality, weight 18
- enterprise_architecture_fit, weight 14
- security_compliance_resilience, weight 18
- implementation_operations_support, weight 14
- customer_market_evidence, weight 14
- commercial_contractual_maturity, weight 12
- ecosystem_integrations, weight 10

Strategic Direction Fit:

- roadmap_product_strategy, weight 18
- regulated_industry_alignment, weight 18
- innovation_architecture_trajectory, weight 14
- openness_portability_exit, weight 14
- data_residency_sovereignty_fit, weight 12
- financial_organizational_durability, weight 12
- buyer_use_case_alignment, weight 12
