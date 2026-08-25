import {
  PUBLIC_CONTENT_PUBLISHER,
  PUBLIC_EDUCATIONAL_DISCLAIMER,
} from './contentTrust.js';
import { getSourceReferences } from './articles/sourceReferenceRegistry.js';

export const methodologyContent = Object.freeze({
  eyebrow: 'Methodology',
  title: 'How fitmacros turns tracking data into guidance.',
  description: 'A transparent overview of the product principles behind estimates, targets, historical context, logging reliability, weight trends, and guarded adaptive guidance.',
  publisher: PUBLIC_CONTENT_PUBLISHER,
  publishedAt: '2026-08-24',
  updatedAt: '2026-08-24',
  disclaimer: PUBLIC_EDUCATIONAL_DISCLAIMER,
  introduction: [
    'fitmacros separates a starting estimate from the evidence that accumulates after you begin tracking. A calculator can suggest a reasonable plan, but the app should not pretend that one formula knows your real-world energy expenditure, adherence, or response from day one.',
    'The methodology below describes the current product approach at a useful public level. It explains the reasoning boundaries that shape guidance without presenting product heuristics as medical rules or exposing implementation details that are not necessary for a user to understand the decision process.',
  ],
  sections: [
    {
      heading: '1. Start with a transparent physiology estimate',
      paragraphs: [
        'fitmacros uses the Mifflin-St Jeor equation to estimate resting energy needs from body weight, height, age, and sex, then applies the selected activity level to create a starting TDEE estimate. That number is an estimate, not a measurement of your personal metabolism.',
        'Predictive equations are useful because they give a consistent starting point when direct calorimetry is unavailable. They also have individual error. For that reason, fitmacros treats formula TDEE as the baseline that can be interpreted alongside later tracking evidence rather than as a permanent truth.',
      ],
    },
    {
      heading: '2. Keep recommended targets separate from the active plan',
      paragraphs: [
        'The engine can compute a recommended calorie and macro target from the current profile, but the target you actively chose remains a separate object. A manual target is not silently replaced simply because the engine would recommend something different.',
        'That separation matters because a recommendation and a decision are not the same thing. fitmacros can flag that a target may deserve review, explain why, and show evidence, while still preserving the user-owned active plan until the user explicitly changes it.',
      ],
    },
    {
      heading: '3. Judge past days using the context that existed on those days',
      paragraphs: [
        'When daily logs have historical target and physiology snapshots, fitmacros uses those snapshots when reviewing old days. A day logged against a 2,100-calorie target should not suddenly look over or under target because today\'s target later changed to 1,900 or 2,300 calories.',
        'If historical context is unavailable, the engine can fall back to the current active target, but that fallback is less trustworthy. The product therefore tracks context coverage so the confidence of a historical interpretation can reflect whether the original target context is actually known.',
      ],
    },
    {
      heading: '4. Logging completeness changes confidence before it changes the conclusion',
      paragraphs: [
        'fitmacros distinguishes the quality of a plan from the completeness of the execution data. Missing food logs do not prove that somebody overate, ate less than planned, or failed the plan. They mean the system has less evidence about what happened.',
        'For analysis that depends on actual intake, the engine first checks whether enough days are logged and whether the available data can support a reliable comparison. Weak coverage should reduce confidence or block a stronger conclusion rather than being converted into a negative adherence judgment.',
      ],
    },
    {
      heading: '5. Weight trends need time and distributed observations',
      paragraphs: [
        'Daily scale weight can move for reasons that are not the same as a change in body fat. fitmacros therefore treats a single weigh-in, or a few closely grouped weigh-ins, as weak evidence for changing a calorie plan.',
        'Trend interpretation is stronger when weight observations are distributed across a meaningful window and can be compared with reasonably complete intake data. Short windows, sparse weigh-ins, abrupt target changes, and noisy measurements all reduce how strongly the product should interpret the result.',
      ],
    },
    {
      heading: '6. Observed TDEE is guarded evidence, not an automatic replacement',
      paragraphs: [
        'Observed TDEE is an estimate derived from logged intake and the direction of body-weight change over time. It can be useful because it incorporates real tracking evidence that a formula does not have, but it is also vulnerable to missing logs, noisy weights, changing targets, and the simplifying assumptions required by any energy-balance estimate.',
        'fitmacros therefore requires a mature evidence window before an observed estimate becomes available, checks data quality and plausibility, and rejects estimates that do not pass those guardrails. When evidence is weak, formula TDEE remains the safer baseline. Even when observed TDEE is usable, it can inform recommendations but cannot change a user target by itself.',
      ],
    },
    {
      heading: '7. Diagnose plan versus execution before recommending a change',
      paragraphs: [
        'A target can be reasonable while execution is inconsistent, and execution can be consistent while the target itself deserves review. fitmacros tries to keep those cases separate because solving the wrong problem creates churn: lowering calories does not fix incomplete logging, and asking for more discipline does not fix a clearly misaligned plan.',
        'The product therefore combines target alignment, logging reliability, adherence patterns, historical context, and trend maturity before stronger guidance is surfaced. The goal is not to make every fluctuation actionable. It is to make the reason for holding, reviewing, or changing a plan easier to understand.',
      ],
    },
    {
      heading: '8. Recommendations remain advisory',
      paragraphs: [
        'fitmacros is designed to explain what the evidence suggests and what uncertainty remains. It does not automatically overwrite manual targets, silently convert a recommendation into a new plan, or treat an observed metric as sufficient reason for an automatic calorie change.',
        'Public methodology and in-product guidance are educational product features, not clinical care. Users with medical conditions, pregnancy, eating-disorder concerns, medication-related nutrition needs, or other situations requiring individualized health advice should use an appropriately qualified health professional rather than relying on app guidance alone.',
      ],
    },
  ],
  sourceReferences: getSourceReferences([
    'mifflin1990',
    'frankenfield2005',
    'hall2012',
    'hallGuo2017',
    'burke2011',
  ]),
  relatedArticleSlugs: Object.freeze([
    'what-observed-tdee-means-and-when-you-should-not-trust-it-yet',
    'why-historical-targets-matter-when-reviewing-old-food-logs',
    'why-incomplete-food-logging-should-lower-confidence-not-count-as-failed-adherence',
    'a-30-day-macro-review-what-to-look-at-before-changing-your-plan',
  ]),
});
