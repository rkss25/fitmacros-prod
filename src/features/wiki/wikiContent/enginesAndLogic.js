export const enginesAndLogicArticle = {
  id: 'engines-and-logic',
  title: 'Engines and Logic',
  category: 'Engines and Logic',
  summary: 'How the core engine is composed, why logic must stay out of screens, and how behavior/recommendation outputs flow through the app.',
  keywords: ['core engine', 'behavior', 'adaptive', 'recommendations', 'strategy', 'projection', 'auto-log', 'guidance'],
  sections: [
    {
      id: 'core-engine-orchestration',
      title: 'Core Engine Orchestration',
      body: [
        {
          type: 'paragraph',
          text: 'runCoreEngine is the central orchestration layer. It does not render UI. It receives profile, active target, logs, weight history, program phases, date range, and today key, then returns a structured output that the product can present on Today, Insights, History, and planning surfaces. Ongoing coaching uses one canonical 30-day history window; reporting ranges remain separate analytical inputs.',
        },
        {
          type: 'ordered-list',
          items: [
            'Validate the input contract. Invalid input returns an empty engine output rather than partial unreliable analysis.',
            'Normalize profile and active target inputs so downstream modules work from predictable shapes.',
            'Use the account-scoped canonical 30-day coaching window for active Brain strategy, durable memory, and observed-TDEE evaluation instead of a screen-selected reporting range.',
            'Compute physiology from profile data: age, BMR, TDEE, and activity multiplier.',
            'Build target state: recommended target, active target, and target alignment.',
            'Build program phase state from saved/active phase inputs.',
            'Compute behavior from daily logs and active target.',
            'Compute progress from weight history.',
            'Build execution state that separates planned targets from actual logged intake and outcome readiness.',
            'Build metabolism state that keeps formula TDEE authoritative while adding a guarded observed-TDEE estimate when evidence quality is sufficient.',
            'Build computed Brain memory from recurring execution, missing-data, phase-response, and metabolism evidence, reconcile it with a versioned persisted checkpoint, then expose the guarded guidance bridge.',
            'Build context that summarizes range confidence, target state, and program phase state.',
            'Compute adaptive analysis and select evidence-backed recommendations.',
            'Build the bounded multi-day Brain strategy from the selected recommendation, active target, phase, execution reliability, and guarded memory support.',
            'Compute coaching readiness and presentation models.',
          ],
        },
        {
          type: 'code',
          text: 'src/core/engine/index.js → runCoreEngine(input) → { physiology, targets, behavior, execution, progress, metabolism, memory, adaptive, recommendations, strategy, coachingReadiness, presentation }',
        },
      ],
    },
    {
      id: 'why-screens-should-not-own-logic',
      title: 'Why Screens Should Not Own Logic',
      body: [
        {
          type: 'paragraph',
          text: 'If Today, Insights, History, and Simulator each calculate their own interpretation of calories or adherence, the app will eventually contradict itself. The engine exists so multiple surfaces can render the same truth with different presentation. UI should decide layout and interaction, not invent nutrition rules.',
        },
        {
          type: 'table',
          columns: ['Layer', 'Should own', 'Should avoid'],
          rows: [
            ['Domain', 'Pure data normalization, sanitization, and reusable product rules.', 'Screen-specific visual state.'],
            ['Core engine', 'Physiology, targets, behavior, progress, recommendations, and presentation-ready analysis.', 'Firebase reads/writes and UI event handlers.'],
            ['Stores', 'Loading, caching, orchestration of repo calls, and bound actions.', 'Hardcoded formulas that should be shared by the engine.'],
            ['Screens/components', 'Rendering, controls, empty states, and composed interaction.', 'Business logic that would need to be duplicated elsewhere.'],
          ],
        },
      ],
    },
    {
      id: 'behavior-engine',
      title: 'Behavior Engine',
      body: [
        {
          type: 'paragraph',
          text: 'The behavior engine reads logged daily data against the active target and selected date range. It produces execution quality signals such as logging coverage, calorie consistency, calorie adherence, macro adherence, highlight cards, and trend-card payloads.',
        },
        {
          type: 'paragraph',
          text: 'This matters because a recommendation is only as trustworthy as the logged data behind it. A user with strong logging coverage and high adherence can be evaluated differently from a user with sparse logs or inconsistent target execution.',
        },
        {
          type: 'note',
          title: 'Practical Interpretation',
          text: 'When a screen says the pattern is readable, drifting, strong, or not ready, that language should be backed by engine outputs. Future copy changes should not bypass those data-quality checks.',
        },
      ],
    },
    {
      id: 'execution-state-layer',
      title: 'Execution State Layer',
      body: [
        {
          type: 'paragraph',
          text: 'Brain v2 Phase 2 adds a dedicated execution state under src/core/engine/execution. It separates the plan the user intended to follow from the intake they actually logged and from outcome readiness such as weight trend availability.',
        },
        {
          type: 'list',
          items: [
            'Planned state reports average target calories and macros for the evaluated range.',
            'Actual state reports average logged calories and macros from logged days only, so unlogged days reduce reliability instead of being treated as zero-intake eating failures.',
            'Reliability state reports logging coverage, logged-day volume, confidence, and whether actual intake is strong enough to drive adaptive phase interpretation.',
            'Adaptive phase energy now uses actual logged intake when execution reliability is sufficient, and falls back to the planned target when data quality is weak.',
          ],
        },
        {
          type: 'note',
          title: 'Boundary',
          text: 'Execution-vs-plan logic belongs in the core engine. Screens may display execution summaries later, but they should not independently decide whether a plan problem, execution problem, or missing-data problem caused the recommendation.',
        },
      ],
    },
    {
      id: 'adaptive-and-recommendations',
      title: 'Adaptive and Recommendations',
      body: [
        {
          type: 'paragraph',
          text: 'Adaptive analysis combines physiology, targets, behavior, progress, and program phase context. Recommendation output is then derived from adaptive status rather than isolated screen heuristics. This is why broad guidance changes are risky: they can affect Today, Insights, and projection-related interpretation at the same time.',
        },
        {
          type: 'list',
          items: [
            'Adaptive viability checks whether the inputs are usable enough to make meaningful recommendations.',
            'Aggressiveness and sustainability checks help separate a technically possible target from a realistically executable one.',
            'Recommendations are downstream of adaptive analysis, so they should not be hardcoded into individual cards.',
          ],
        },
      ],
    },
    {
      id: 'brain-evidence-layer',
      title: 'Brain Evidence Layer',
      body: [
        {
          type: 'paragraph',
          text: 'Brain v2 Phase 1 adds an engine-owned evidence layer under src/core/engine/evidence. It does not change screens or user-facing copy. It makes adaptive recommendation candidates easier to audit by attaching deterministic signal IDs, evidence IDs, data-quality metadata, confidence source, and decision records.',
        },
        {
          type: 'list',
          items: [
            'Brain signals describe the target, behavior, progress, data-quality, and recommendation facts that contributed to a decision.',
            'Brain evidence groups those signals into a recommendation basis with confidence and data quality.',
            'Brain decisions record the selected recommendation action and the evidence IDs behind it.',
            'The decision ledger is additive. Existing recommendation payloads remain compatible for Today, Insights, Projection, and presentation consumers.',
          ],
        },
        {
          type: 'note',
          title: 'Boundary',
          text: 'Screens should not compute evidence or infer coaching intelligence. Future explainability UI can display simplified evidence summaries, but the evidence model itself belongs in the core engine.',
        },
      ],
    },
    {
      id: 'brain-scenario-map',
      title: 'Brain Scenario Map',
      body: [
        {
          type: 'paragraph',
          text: 'The “brain” should be understood as deterministic interpretation layered on top of engine outputs. It should not invent facts that are not present in profile, targets, logs, weight history, program phase, or computed behavior. When inputs are weak, the statement should become cautious instead of confident.',
        },
        {
          type: 'table',
          columns: ['Verified condition', 'Brain should say', 'Brain should avoid'],
          rows: [
            ['Logging coverage is low', '“There is not enough consistent data yet to make a strong pattern claim.”', 'Do not recommend aggressive target changes from sparse logs.'],
            ['Calories are consistently over target and weight trend is rising during a cut', '“The current intake pattern is likely not aligned with the cut target.”', 'Do not blame one isolated day if the range pattern is the evidence.'],
            ['Calories are near target but protein is repeatedly low', '“Calories are controlled, but protein execution is the main macro gap.”', 'Do not mark the day/range as complete simply because calories are close.'],
            ['Manual target materially differs from recommended target', '“You are following an active target that differs from the engine recommendation.”', 'Do not silently compare behavior against the recommended target if active target is different.'],
            ['Weight trend is unavailable', '“Progress confidence is limited until weight history exists.”', 'Do not infer fat loss or gain from food logs alone.'],
          ],
        },
      ],
    },

    {
      id: 'brain-scenario-regression-suite',
      title: 'Brain Scenario Regression Suite',
      body: [
        {
          type: 'paragraph',
          text: 'Brain v2 Phase 3 adds a named scenario suite under src/core/engine/scenarios. The suite protects product-like coaching cases end to end instead of only testing isolated helper functions.',
        },
        {
          type: 'list',
          items: [
            'Scenario fixtures define deterministic profile, target, log, weight-history, program-phase, Today, Insights, and Projection inputs.',
            'Scenario assertions verify selected recommendations, evidence IDs, blocked signal reasons, execution intake basis, surface card IDs, and projection realism outputs.',
            'The current catalog covers low logging, flat cut trend, cut over target but below TDEE, gain under-fueling, high-variance maintenance, weekend drift, manual target respect, hard target failures, protein/fat crowding, low-carb target warnings, target snapshot changes, active cut/gain phase mismatches, and aggressive projection timelines.',
          ],
        },
        {
          type: 'note',
          title: 'Boundary',
          text: 'Scenario tests are guardrails, not product logic. Future Brain phases should add or update named scenarios before decomposing Today, modularizing Projection, adding observed TDEE, or introducing durable memory/strategy behavior.',
        },
      ],
    },
    {
      id: 'brain-today-surface-decomposition',
      title: 'Brain Today Surface Decomposition',
      body: [
        {
          type: 'paragraph',
          text: 'Brain v2 Phase 4 decomposes the Today intelligence surface under src/core/engine/surfaceAnalysisModules/today while preserving the existing analyzeTodaySurface API and card output contract.',
        },
        {
          type: 'list',
          items: [
            'todayState.js owns calorie-runway state, TDEE context, and constrained-room carry decisions.',
            'todayMacros.js owns remaining-macro classification.',
            'todayActionFamilies.js owns correction-family selection and routes open, constrained, nearly closed, and closed action lines.',
            'todayRecurringPatterns.js owns recurring-pattern lines and suppression of generic lines that would repeat the same signal.',
            'todayTemplateFit.js owns deterministic template filtering, portion scoring, and ranking.',
            'todayCandidates.js owns Today recommendation-candidate shaping and selection.',
            'todayCopy.js owns the existing titles, descriptions, status labels, detail-line wording, and template wording.',
            'todaySurface.js orchestrates those focused modules into the unchanged Today card array.',
          ],
        },
        {
          type: 'note',
          title: 'Compatibility boundary',
          text: 'src/core/engine/surfaceAnalysisModules/today.js remains a thin compatibility export. Screens and stores should keep consuming the public surface analysis boundary rather than importing Today internals. Phase 4 changed ownership and maintainability only; it did not change formulas or user-facing guidance.',
        },
      ],
    },


    {
      id: 'brain-observed-tdee-foundation',
      title: 'Brain Observed TDEE Foundation',
      body: [
        {
          type: 'paragraph',
          text: 'Brain v2 Phase 5 adds an engine-owned metabolism state under src/core/engine/metabolism. It estimates observed TDEE from reliable actual logged intake and weight-trend evidence while keeping formula TDEE as the active physiology value.',
        },
        {
          type: 'list',
          items: [
            'Observed TDEE requires a minimum 14-day evidence window, adequate logging coverage, enough logged days, and weigh-ins distributed across both the early and late parts of the range.',
            'Longer 21-day windows, stronger log volume, more weigh-ins, and lower weight noise can raise confidence. Target or physiology changes inside the range reduce confidence.',
            'Implausible estimates are rejected instead of being clamped into a plausible-looking value.',
            'The metabolism contract exposes formula TDEE, observed estimate, confidence, data quality, evidence IDs, derivation details, and recommended use.',
            'Observed TDEE never overrides formula TDEE and cannot trigger a calorie-target change by itself.',
          ],
        },
        {
          type: 'note',
          title: 'Current boundary',
          text: 'Phase 5 is an engine and evidence foundation only. Screens do not display observed TDEE yet, Projection does not consume it automatically, and there is no Firestore persistence. Future phases may use moderate/high-confidence metabolism evidence as one input among several, but never as an unquestioned truth.',
        },
      ],
    },

    {
      id: 'brain-computed-memory-foundation',
      title: 'Brain Memory Foundation and Safe Consumption',
      body: [
        {
          type: 'paragraph',
          text: 'Brain v2 Phase 6A adds an engine-owned computed memory state under src/core/engine/memory. Phase 6B consumes mature memory through a guarded guidance bridge. Phase 6C persists one bounded derived checkpoint per user while keeping fresh computed evidence authoritative.',
        },
        {
          type: 'list',
          items: [
            'Memory separates recurring risks, recurring strengths, missing-data reliability, program-phase response, and guarded observed-TDEE context.',
            'Active patterns require repeated observations, adequate logging coverage, and evidence across independent weeks.',
            'Recent contradictory evidence can weaken or resolve older memories so patterns do not remain permanently active after behavior improves.',
            'Logging gaps can become a reliability memory while weak coverage blocks confident calorie or macro behavior claims.',
            'Target changes and program-phase changes reduce data quality and confidence.',
            'A single observed-TDEE window remains emerging and cannot become durable metabolism memory until independent windows confirm it.',
            'Every memory item carries deterministic signal/evidence IDs, confidence, evidence window, supporting day keys, contradicting day keys, and explicit no-auto-adjustment safety.',
          ],
        },
        {
          type: 'list',
          items: [
            'Phase 6B consumes only active, guidance-eligible memory and requires the current surface evidence to support the same concern.',
            'Today may modestly reprioritize matching existing actions; fat-crowding memory can prefer the existing lean-recovery family only when the current constrained macro state independently supports it.',
            'Insights may reprioritize matching recurring-pattern, logging, calorie, protein, or macro-balance cards and reduce confidence when logging reliability is the recurring limitation.',
            'Resolved recurring memory suppresses stale weekend or recurring-pattern warnings instead of keeping old coaching active.',
            'Matching memory evidence can support an independently selected adaptive recommendation without changing its type, priority, selected action, or target values.',
          ],
        },
        {
          type: 'list',
          items: [
            'Phase 6C stores one versioned checkpoint at users/{uid}/brain_memory/current through src/lib/firebase/brainMemoryRepo.js and src/stores/brainMemoryStore.js.',
            'The checkpoint contains only normalized pattern metadata, evidence windows, confidence, deterministic IDs, continuity dates, and data-quality fields; it does not duplicate raw logs or full engine output.',
            'Fresh computed evidence wins. Persisted patterns are carried only when the current loaded window is too short or weak, and age/target/phase changes reduce their authority.',
            'Deterministic fingerprints suppress unchanged writes, duplicate in-flight writes are blocked, and later changes are throttled.',
          ],
        },
        {
          type: 'note',
          title: 'Current boundary',
          text: 'Durable memory is now persisted as a derived cache, but it is still not an independent coaching authority. It cannot create recommendations, alter target values, override observed-TDEE safeguards, add new copy, or change Projection behavior. Today and Insights continue using the Phase 6B current-evidence guardrails.',
        },
      ],
    },

    {
      id: 'brain-strategy-foundation',
      title: 'Brain Strategy Planning, Lifecycle, and Presentation',
      body: [
        {
          type: 'paragraph',
          text: 'Brain v2 Phase 7A adds the engine-owned strategy plan, Phase 7B adds the lifecycle that starts, continues, completes, holds, replaces, or invalidates that plan, Phase 7C exposes the active strategy through one shared Today and Insights presentation adapter, and Phase 7D closes the final data-window, lifecycle, provenance, conflict, and observability gaps. The recommendation layer remains the authority, and strategy still cannot apply target changes.',
        },
        {
          type: 'list',
          items: [
            'The contract allows one primary objective, at most two supporting objectives, at most three structured actions, measurable success criteria, a review trigger, a bounded horizon, deterministic IDs, and evidence/decision traceability.',
            'Target repair, logging improvement, calorie increase/decrease review, target-alignment review, and current-target stabilization are mapped from the existing adaptive recommendation families.',
            'Target-adjustment actions are review-only, require a user decision, and cannot auto-apply or change targets.',
            'Active guidance-eligible memory may add one supporting objective for logging gaps, weekend drift, protein misses, fat crowding, calorie overshoot, or stable execution, but memory cannot create a strategy by itself.',
            'Observed TDEE remains non-authoritative and cannot create a strategy by itself.',
            'Manual active targets remain protected. The strategy records the active target source instead of silently switching to the engine recommendation.',
            'Phase 7B anchors one review window, tracks strategy age, continuation count, completion state, and evidence strengthening or weakening.',
            'A competing recommendation is held for a three-day minimum window unless target setup becomes unsafe, the active target or program phase changes, or the review window is due.',
            'One account-scoped transient in-memory snapshot passes the previous strategy back into the engine. No Firestore or local-storage strategy persistence exists.',
            'Phase 7C gives Today the immediate action and review point, while Insights receives the same focus plus rationale and progress criteria through the shared surface-presentation boundary.',
            'Inactive or terminal strategies are not shown as a current plan, and trigger-based review wording avoids claiming cross-refresh lifecycle continuity.',
            'Phase 7D separates the canonical 30-day coaching history from custom Today/Insights reporting data and makes history cache identity range-aware.',
            'Target provenance is persisted as engine_recommended, user_override, or legacy_unspecified, and real saved/retained target decisions create account-scoped review receipts.',
            'Completed and invalidated strategies remain terminal for seven days unless target, program phase, or recommendation-owned material evidence changes; ordinary rolling 30-day window movement is excluded from that decision.',
            'Memory-backed success criteria are advisory, while Today and Insights suppress trace-backed or recommendation-owned duplicates and preserve independent important warnings without trace overlap.',
            'Canonical coaching reads reject stale account/range completions, bounded paginated caches refetch after an underfilling deletion, and safe recovery clears memory, lifecycle, and review-progress state together.',
            'Brain health telemetry sends bounded lifecycle, memory, metabolism, and suppression codes through the existing consent-aware observability path without raw logs, weights, notes, or account identifiers.',
            'The named Brain product catalog now contains 31 scenarios, including rolling-window terminal cooldown, material target/program re-eligibility, custom-range isolation, warning preservation, and no automatic target changes.',
          ],
        },
        {
          type: 'note',
          title: 'Current boundary',
          text: 'Phase 7D and corrective passes 7D-R1 through 7D-R5 complete the code-level strategy integration hardening gate: Today and Insights share one active-strategy interpretation, coaching inputs and requests are account/range isolated, review decisions can complete lifecycle state, ordinary rolling windows cannot restart terminal plans, and independent important warnings remain visible. Lifecycle continuity remains transient across full reloads, target changes remain user-controlled, Projection remains separate, and production completion still requires the pending full validation and deployment gates.',
        },
      ],
    },

    {
      id: 'auto-log-boundary',
      title: 'Auto-Log Boundary',
      body: [
        {
          type: 'paragraph',
          text: 'Auto-log is a premium-sensitive feature. Template mutation access checks whether auto-log is allowed, and user-triggered sync is routed through the Firebase HTTP sync helper instead of being hidden in a screen component. This keeps premium gating, template writes, and server sync concerns separated.',
        },
        {
          type: 'note',
          title: 'Future Documentation Gap',
          text: 'A deeper auto-log article should document template slots, day-key handling, reconciliation/backfill behavior, pending/unresolved day keys, and Firestore write cost assumptions from the exact domain/store/repo implementation.',
        },
      ],
    },
  ],
};
