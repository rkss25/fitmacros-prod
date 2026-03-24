# Charts & Insights hardening

## Premium chart-system redesign

This update hardens the Insights chart layer around a single premium chart system instead of a mixed set of chart experiments.

### What changed
- Replaced the stacked chart grid with a full-width, one-card carousel.
- Standardized the chart shell so every chart now uses the same card height, header rhythm, plot area, takeaway row, and summary footer.
- Rebuilt the active chart family around five approved forms only:
  - Line trend
  - Bullet comparison
  - Diverging deviation bars
  - Heat strip
  - Waterfall
- Removed the old visual dependence on grouped bars and generic drift blocks for the active chart path.
- Added a chart axis helper so x/y label density now adapts to available width instead of shrinking text until it becomes unreadable.
- Moved chart detail language away from technical chart mechanics and toward user-facing proof, goal impact, and next move.
- Updated the report exporter so it consumes the new chart family model instead of the old chart kinds.

### Guardrails
- Do not introduce a new chart family unless the existing five approved families cannot express the decision question cleanly.
- Do not allow two charts that answer the same user question to coexist in the main carousel.
- Do not allow chart cards with custom heights or custom spacing rules outside the shared shell.
- Do not shrink axis labels to fit. Reduce tick count instead.
- Do not expose developer-facing chart metadata such as data source, interaction model, or chart states in the user UI.
- Do not let report charts diverge visually from the on-screen chart family.

### Manual QA focus
- Verify the carousel shows one full-width card at a time and snaps cleanly on mobile and desktop.
- Verify left and right arrows fade correctly at the ends of the carousel.
- Verify bullets reflect the active slide and remain visible on smaller screens.
- Verify x/y labels remain readable for 7D, 14D, and wider ranges.
- Verify every chart card keeps the same outer size regardless of chart family.
- Verify the takeaway sentence answers a different question from the card title and does not repeat the same statement.
- Verify the report export still opens a printable report window and shows the updated chart summaries.
