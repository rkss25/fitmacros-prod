# TYPOGRAPHY GOVERNANCE MODEL

## CORE PRINCIPLE

Typography is NOT defined per screen.
Typography is defined by:
1. Global tokens
2. Semantic roles
3. Screen purpose

---

## SCREEN TYPES

### CONTENT SCREENS
Used for reading:
- help
- legal
- company

Roles allowed:
- pageTitle
- pageDescription
- sectionTitle
- paragraph

---

### PRODUCT SCREENS
Used for interaction and data:
- today
- history
- quick log
- insights
- templates

Roles allowed:
- sectionLabel
- rowTitle
- rowMeta
- miniCardLabel
- miniCardBody
- metricPrimary
- metricSecondary

---

## RULES

### Allowed
- Only semantic roles
- Only roles allowed for that screen type

### Forbidden
- Hardcoded font sizes
- Hardcoded colors
- Using content roles inside product screens and vice versa

---

## ENFORCEMENT

Guardrails script:
npm run lint:typography

This will:
- detect role misuse
- block PRs if violated