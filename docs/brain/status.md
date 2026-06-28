# fitmacros Product Intelligence status

Updated: 2026-06-28

## Purpose

This document replaces the old PI1-PI7 phase-note stack with one concise status page. The current code remains the source of truth for Product Intelligence behavior.

## Current direction

- Keep guidance centralized in shared/domain intelligence layers instead of duplicating coaching logic inside screens.
- Today, Insights, and Simulator should consume shared analysis outputs where practical.
- Guidance should respect the user's active targets and should not force alignment with recommended onboarding targets when the user has manually chosen targets.
- Product Intelligence should remain concrete, non-generic, and macro-aware.

## Preserved principles

- Avoid putting business logic into UI components.
- Keep physiology, targets, behavior, recommendations, and presentation boundaries clear.
- Keep adherence capped and target-aware.
- Keep future coaching/marketplace ideas separate from current tracking logic until explicitly approved.

## Current risk areas

- Simulator/Projection and guidance logic are high-value areas and should not be broadly refactored during unrelated UI work.
- Any future intelligence work should start with a fresh audit of the actual current engine/domain files before implementation.

## Removed historical docs

The old PI phase notes were documentation-only and were removed to reduce repo noise. They should not be treated as source of truth over current code.
