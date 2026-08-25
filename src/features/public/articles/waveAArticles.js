import { DEFAULT_ARTICLE_METHODOLOGY_KEY } from './articleMethodology.js';
import { ARTICLE_PILLAR_KEYS } from './articlePillars.js';
import { getSourceReferences } from './sourceReferenceRegistry.js';

export const WAVE_A_ARTICLE_SLUGS = Object.freeze([
  'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent',
  'why-incomplete-food-logging-should-lower-confidence-not-count-as-failed-adherence',
  'how-to-read-a-weight-trend-without-overreacting-to-daily-scale-changes',
  'manual-macro-targets-vs-calculator-recommendations-when-each-makes-sense',
  'what-observed-tdee-means-and-when-you-should-not-trust-it-yet',
  'why-historical-targets-matter-when-reviewing-old-food-logs',
]);

export const waveAArticles = [
  {
    slug: WAVE_A_ARTICLE_SLUGS[0],
    pillarKey: ARTICLE_PILLAR_KEYS.EXECUTION_ADHERENCE,
    category: 'Adjustments',
    title: 'How to tell whether your calorie target is wrong or your execution is inconsistent',
    readTime: '7 min read',
    excerpt: 'A stalled result does not automatically mean the target is wrong. Separate plan quality from execution quality first, then decide whether to hold, simplify, or review the calorie target.',
    publishedAt: '2026-08-24',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['hall2012', 'hallGuo2017', 'burke2011', 'burrows2019DietaryAssessment']),
    relatedSlugs: [
      'when-to-adjust-your-targets-and-when-to-stay-the-course',
      'why-incomplete-food-logging-should-lower-confidence-not-count-as-failed-adherence',
      'what-observed-tdee-means-and-when-you-should-not-trust-it-yet',
      'how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong',
    ],
    introduction: [
      'When progress looks wrong, there are at least two different problems that can produce the same symptom: the plan may be poorly matched to the goal, or the plan may be reasonable but not consistently represented by what was actually eaten and logged. Treating those as the same problem is one of the fastest ways to make a tracking plan harder than it needs to be.',
      'fitmacros separates plan quality from execution quality on purpose. Before asking whether calories should change, the more useful first question is whether the available food logs and weight trend are reliable enough to show what happened under the current target.',
    ],
    sections: [
      {
        heading: 'The same flat trend can mean different things',
        paragraphs: [
          'Imagine two people both have a 2,200-calorie target and both see little movement in their weight trend. One averages about 2,200 kcal on well-logged days with strong coverage across the review window. The other has several unlogged dinners, a few partially logged weekends, and a logged average of 2,200 kcal only because some intake is missing. The scale result looks similar, but the evidence does not support the same diagnosis.',
          'In the first case, the target may deserve review if the trend remains inconsistent with the goal after enough reliable evidence accumulates. In the second, lowering the target would be premature because the actual intake pattern is still uncertain. A smaller number on the plan does not fix incomplete evidence about execution.',
        ],
      },
      {
        heading: 'Define plan quality and execution quality separately',
        paragraphs: [
          'Plan quality asks whether the active calorie target is a defensible starting point for the goal. That can depend on the original recommendation, current body weight, intended phase, prior response, and whether the user deliberately chose a manual target for a reason.',
          'Execution quality asks a different set of questions: was food logging complete enough to represent intake, were logged days reasonably close to the active target, were there repeatable patterns such as weekends or restaurant meals that consistently changed intake, and is the review window long enough to distinguish a pattern from noise?',
          'A good review keeps those two columns separate until the evidence supports joining them. If execution data is weak, the target cannot be judged confidently. If execution is strong and the trend remains clearly misaligned, then the target itself becomes a more plausible explanation.',
        ],
      },
      {
        heading: 'Worked example: four plan-versus-execution cases',
        paragraphs: [
          'Case 1 — reasonable plan, inconsistent execution: the target is 2,200 kcal, but reliably logged days average 2,400–2,500 kcal and several high-friction meals are often omitted. The useful action is to improve the execution workflow, not lower the target.',
          'Case 2 — questionable plan, consistent execution: the target is 2,200 kcal, intake is repeatedly close to that number, logging coverage is strong, and a mature weight trend moves in a direction that conflicts with the goal. This is the case where a target review becomes more defensible.',
          'Case 3 — reasonable plan, good execution: intake is close to target and the trend is broadly consistent with the goal. The decision is usually to hold the plan instead of trying to optimize a result that is already working.',
          'Case 4 — insufficient evidence: the target might be right or wrong, but too many days are missing and the weight data is sparse. “Not enough evidence yet” is the correct diagnosis. It is not a failure state; it is a signal to improve the next review window.',
        ],
      },
      {
        heading: 'Decision framework: diagnose before changing calories',
        paragraphs: [
          'Use the following order because each step determines whether the next one can be trusted.',
        ],
        bullets: [
          'Confirm the active target and whether it was recommended or manually chosen.',
          'Check logging coverage and identify obvious incomplete days before calculating an intake average.',
          'Compare actual logged intake with the active target on the days that are credible enough to interpret.',
          'Review the weight trend across a meaningful window using distributed weigh-ins rather than one or two scale readings.',
          'Ask whether a recent target change, travel, illness, training change, or other disruption makes the window unusually noisy.',
          'Only after those checks, decide whether the best next move is hold, simplify execution, gather more evidence, or review the target.',
        ],
      },
      {
        heading: 'What would change the conclusion?',
        paragraphs: [
          'A target that looks wrong under weak logging can look perfectly reasonable once the missing meals are captured. Conversely, a target that looks reasonable during a noisy first week can deserve review after several weeks of close execution and a persistent trend that conflicts with the goal.',
          'The conclusion can also change when the active plan changes. If a user moves from maintenance to a cut, or manually changes calories mid-month, the new target needs its own evidence window. Mixing results from different plans without historical context can make a sound target look inconsistent.',
        ],
      },
      {
        heading: 'Common mistakes in plan-versus-execution reviews',
        paragraphs: [
          'One common mistake is using the scale as the only judge of execution. A flat week does not prove the food target was followed. Another is using logged average intake as though it were total intake when several meals or days are missing. Dietary self-report research consistently shows that energy-intake reporting can contain substantial measurement error, so incomplete tracking should be interpreted carefully rather than converted into a precise energy-balance conclusion.',
          'A third mistake is responding to an execution problem with a harsher plan. If the current target already creates enough friction that weekends are regularly untracked or meals are repeatedly estimated after the fact, lowering calories can increase the gap between the written plan and real behavior.',
        ],
      },
      {
        heading: 'When not to act',
        paragraphs: [
          'Do not change calories because of a single high weigh-in, a few incomplete days, or one difficult weekend. Do not use an adjustment as punishment for eating above target. And do not treat a manually chosen plan as automatically wrong just because it differs from the calculator recommendation.',
          'If the review includes illness, medication changes, pregnancy, eating-disorder concerns, or another situation where nutrition needs may require individualized clinical judgment, app-based target adjustments are not an appropriate substitute for qualified professional care.',
        ],
      },
      {
        heading: 'How fitmacros separates plan quality from execution quality',
        paragraphs: [
          'fitmacros keeps the active target, daily execution, logging reliability, historical target context, and weight-trend evidence as separate inputs. Low logging coverage can reduce confidence or block stronger interpretation instead of forcing the engine to declare that the target failed.',
          'When execution is reliable enough to judge, the product can distinguish “the plan appears viable but execution is drifting” from “execution is close to plan but the outcome deserves review.” That distinction is more useful than a single adherence score because the corrective action depends on which side of the problem is actually weak.',
        ],
      },
    ],
    conclusion: [
      'Before changing a calorie target, identify whether the problem is the plan, the execution, or the evidence itself. A good target cannot compensate for incomplete execution, and stronger discipline cannot rescue a target that is clearly misaligned. The useful decision comes from separating those possibilities instead of reacting to the same surface symptom.',
    ],
  },
  {
    slug: WAVE_A_ARTICLE_SLUGS[1],
    pillarKey: ARTICLE_PILLAR_KEYS.EXECUTION_ADHERENCE,
    category: 'Adherence',
    title: 'Why incomplete food logging should lower confidence, not count as failed adherence',
    readTime: '7 min read',
    excerpt: 'An unlogged meal does not tell you how many calories were eaten. Missing data should reduce confidence about intake while remaining separate from the question of whether the logging habit itself was consistent.',
    publishedAt: '2026-08-24',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['burke2011', 'burke2012', 'burrows2019DietaryAssessment']),
    relatedSlugs: [
      'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent',
      'why-most-macro-trackers-quit-in-week-three-and-how-to-not-be-one-of-them',
      'when-to-adjust-your-targets-and-when-to-stay-the-course',
    ],
    introduction: [
      'If Tuesday has no dinner logged, the app knows that Tuesday is incomplete. It does not know whether dinner was 400 kcal, 1,400 kcal, or skipped entirely. Turning that missing information into a confident calorie judgment creates false precision.',
      'A better model separates two questions: “How complete was the logging?” and “On the days we can reasonably evaluate, how close was intake to the active plan?” Missing data can legitimately reduce confidence in the second question without being treated as proof of overeating, undereating, or failed nutrition adherence.',
    ],
    sections: [
      {
        heading: 'Logging adherence and nutrition adherence are not the same thing',
        paragraphs: [
          'Logging adherence describes whether the tracking behavior happened. If seven days were available and only four had credible food records, logging coverage is limited. That is a real behavioral observation and can be useful because it tells you how much of the period is visible.',
          'Nutrition adherence describes how actual intake compared with the active calorie or macro target. That question requires enough intake data to represent what was eaten. If a day is missing, the app can say the day was not logged; it cannot honestly say the person ate below target, above target, or exactly on target.',
          'Keeping these concepts separate prevents a common analytical error: using absence of data as if it were a measured zero.',
        ],
      },
      {
        heading: 'Why self-reported intake deserves an uncertainty label',
        paragraphs: [
          'Food tracking is useful, but it is still self-reported dietary data. Reviews comparing common dietary-assessment methods with doubly labeled water show that reported energy intake can differ materially from independently measured expenditure, and the size of the error varies between people and methods. That does not make tracking useless; it means the data should be interpreted with its limitations visible.',
          'In a consumer tracker, incomplete logging adds another layer of uncertainty on top of normal portion, recipe, label, and memory error. The appropriate response is not to pretend the missing intake can be reconstructed perfectly. It is to lower confidence in conclusions that depend on total intake.',
        ],
      },
      {
        heading: 'Worked example: a seven-day week with two missing evenings',
        paragraphs: [
          'Suppose the active target is 2,100 kcal. Five days are logged carefully and average 2,080 kcal. On two days, breakfast and lunch are logged but dinner is missing. If those partial days are treated as complete, the weekly average might appear artificially low and create the false impression that the target was followed with a large deficit.',
          'A more defensible interpretation is: five days provide usable intake evidence, two days are incomplete, and overall coverage is not strong enough to estimate the true seven-day average confidently. The tracker can still identify that the logging workflow broke on two evenings and help simplify that part of the routine. It should not turn the missing dinners into a nutrition verdict.',
        ],
      },
      {
        heading: 'Decision framework: what incomplete data can and cannot tell you',
        paragraphs: [
          'Use missing data to decide how much confidence the analysis deserves, then separate the conclusions that remain valid from those that do not.',
        ],
        bullets: [
          'You can conclude that logging coverage was incomplete when meals or days are missing.',
          'You can often identify where the logging workflow failed — for example, restaurant dinners or weekends — if the pattern repeats.',
          'You can evaluate calorie or macro alignment on sufficiently complete logged days.',
          'You cannot assume unlogged intake was zero or infer a precise weekly calorie average from partial days.',
          'You should not use incomplete intake data alone to justify an observed-TDEE estimate or a calorie-target change.',
        ],
      },
      {
        heading: 'What would change the conclusion?',
        paragraphs: [
          'The interpretation becomes stronger when the missing days are backfilled accurately or when a later review window has consistently complete logs. If the previously missing dinners turn out to be close to target, the plan may look more viable than the partial data suggested. If they are repeatedly much higher than target, the issue becomes an execution pattern rather than a target-calculation problem.',
          'Confidence can also improve without perfect logging. A tracker does not need laboratory-grade dietary measurement to be useful. It needs enough consistent, representative information that the conclusions are proportional to the data quality rather than more certain than the evidence allows.',
        ],
      },
      {
        heading: 'Common mistakes with missing food logs',
        paragraphs: [
          'The most damaging mistake is treating an empty day as a zero-calorie day. Another is averaging complete and partial days together without flagging the difference. A third is lowering calories because the scale did not respond as expected even though the intake record is too incomplete to show whether the target was actually executed.',
          'There is also a behavioral mistake: trying to recover from a missed day by reconstructing every ingredient from memory with false precision. When a reasonable estimate is possible, use it. When it is not, mark the uncertainty and focus on making the next similar situation easier to log.',
        ],
      },
      {
        heading: 'When not to act',
        paragraphs: [
          'Do not make a strong calorie or metabolism conclusion from a window dominated by missing food logs. Do not punish the plan because the tracking record is incomplete, and do not label the person as non-adherent to nutrition when the actual intake is unknown.',
          'If tracking itself is becoming obsessive, distressing, or clinically inappropriate, the answer is not to demand more detailed logging. Nutrition tracking should remain a tool, and users with eating-disorder concerns or other situations requiring individualized care should seek qualified professional support.',
        ],
      },
      {
        heading: 'How fitmacros handles logging reliability',
        paragraphs: [
          'fitmacros measures logging coverage separately from logged-day calorie consistency. The engine also has a stricter range-level adherence view where missing days reduce the overall range score, but that score is not treated as proof of known intake on those missing days. Execution reliability is evaluated separately so weak coverage can block stronger conclusions.',
          'That distinction matters for guidance. A low-coverage window can still produce a useful message such as “logging is too sparse to judge the plan confidently” without pretending the app knows what happened nutritionally. Better evidence should increase confidence before it increases the strength of the recommendation.',
        ],
      },
    ],
    conclusion: [
      'Incomplete logging is information about data quality and about the logging habit. It is not a direct measurement of calorie adherence. Keep those concepts separate, improve the next evidence window, and reserve strong nutrition conclusions for periods where the intake record can actually support them.',
    ],
  },
  {
    slug: WAVE_A_ARTICLE_SLUGS[2],
    pillarKey: ARTICLE_PILLAR_KEYS.PLANNING_TRENDS,
    category: 'Adjustments',
    title: 'How to read a weight trend without overreacting to daily scale changes',
    readTime: '7 min read',
    excerpt: 'Daily scale weight is noisy. A useful trend comes from repeated measurements, consistent conditions, and enough time to separate short-term water and glycogen changes from a persistent direction.',
    publishedAt: '2026-08-24',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['hall2012', 'hallGuo2017', 'selfWeighing2016', 'shiose2022GlycogenHydration']),
    relatedSlugs: [
      'when-to-adjust-your-targets-and-when-to-stay-the-course',
      'what-observed-tdee-means-and-when-you-should-not-trust-it-yet',
      'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent',
    ],
    introduction: [
      'A scale can be precise to 0.1 kg and still be a poor short-term measure of fat change. Body weight reflects more than body fat, so the number can move meaningfully from one morning to the next even when the underlying energy-balance direction has not changed.',
      'The useful question is therefore not “Did my weight go up today?” but “What direction is the weight pattern taking across enough comparable observations, and is the intake evidence strong enough to explain that pattern?”',
    ],
    sections: [
      {
        heading: 'Why one weigh-in is weak evidence',
        paragraphs: [
          'Scale weight includes body water, stored carbohydrate, gastrointestinal contents, and many other components in addition to fat mass. Research on glycogen and hydration shows that changes in carbohydrate storage are associated with changes in body water, which is one reason a higher-carbohydrate day can change scale weight without representing an equivalent change in body fat.',
          'Short-term energy-balance models also show that body-weight response is dynamic rather than a fixed conversion where every calorie surplus or deficit appears immediately on the scale. The practical consequence is simple: one morning can be real as a measurement and still be uninformative as a decision signal.',
        ],
      },
      {
        heading: 'Use consistent conditions to reduce avoidable noise',
        paragraphs: [
          'A trend is easier to interpret when measurements are taken under broadly similar conditions. For many people that means weighing at roughly the same time of day, using the same scale on the same surface, and avoiding comparisons between very different states such as a late-evening measurement after dinner and an early-morning measurement after using the bathroom.',
          'Consistency does not remove normal biological variation, and it does not make daily weighing mandatory. It simply reduces measurement noise so the remaining pattern is easier to read. If frequent weighing is stressful or inappropriate for you, a less frequent strategy may be better even if the statistical trend develops more slowly.',
        ],
      },
      {
        heading: 'Worked example: the trend can fall while individual days rise',
        paragraphs: [
          'Imagine a two-week sequence that starts around 82.0 kg. Several mornings read 82.1, 81.8, 82.2, 81.7, and 81.9 kg. The second week includes 81.8, 81.5, 81.9, 81.4, and 81.6 kg. There are upward days inside both weeks, but the center of the observations has shifted downward.',
          'Now imagine reacting to the 82.2 kg reading on day three by cutting calories immediately. That decision would have been based on the highest short-term point just before the broader pattern became clearer. Trend thinking is useful precisely because it prevents a single noisy observation from overriding the rest of the evidence.',
        ],
      },
      {
        heading: 'Decision framework: read direction, maturity, and context',
        paragraphs: [
          'A useful weight review asks more than whether the line slopes up or down.',
        ],
        bullets: [
          'Are there enough weigh-ins to see a pattern rather than a single comparison?',
          'Are measurements distributed across the review window instead of clustered into one or two days?',
          'Were the weigh-ins taken under reasonably comparable conditions?',
          'Did calorie targets, training, travel, carbohydrate intake, illness, or routine change substantially during the same window?',
          'Is food logging complete enough to compare the trend with actual intake?',
          'Does the observed direction persist long enough that it deserves a plan decision rather than simple observation?',
        ],
      },
      {
        heading: 'What would change the conclusion?',
        paragraphs: [
          'A short upward run after travel, a high-sodium restaurant meal, or a large carbohydrate change may look different once several normal-routine measurements are added. A flat-looking trend may also change when sparse weigh-ins become more evenly distributed across the month.',
          'Conversely, if the same direction persists across repeated comparable measurements while intake data is reliable, the trend becomes harder to dismiss as noise. The point of waiting is not to avoid decisions forever; it is to let the evidence mature enough that the decision is about the pattern rather than the last number you saw.',
        ],
      },
      {
        heading: 'Common mistakes when reading scale data',
        paragraphs: [
          'The first mistake is comparing today only with yesterday. The second is cherry-picking the lowest or highest reading as the “real” weight. The third is changing calories every time the scale moves against the desired direction. A fourth is assuming a smooth trend should exist even when weigh-ins are sparse and taken under inconsistent conditions.',
          'Another mistake is turning a trend into a precise fat-loss calculation. Weight change contains multiple components, and simple energy-balance estimates require assumptions. A trend can be highly useful for direction without being precise enough to say exactly how much body fat changed in a short period.',
        ],
      },
      {
        heading: 'When not to act',
        paragraphs: [
          'Do not change the plan because of one unusual morning, a couple of post-travel readings, or a short window immediately after a large routine change. Do not force more frequent weighing if the process is creating distress or harmful behavior.',
          'Unexpected rapid weight changes, swelling, dehydration concerns, or other symptoms can be medical rather than a normal tracking problem. Those situations should not be diagnosed from a macro-tracking trend and may require appropriate clinical evaluation.',
        ],
      },
      {
        heading: 'How fitmacros interprets weight evidence',
        paragraphs: [
          'fitmacros uses distributed weight observations as one part of a broader evidence window. The observed-TDEE logic checks that enough weight entries exist, that the early and late parts of the window both contain measurements, and that enough time separates those observations before it treats the trend as mature evidence.',
          'The product then combines weight evidence with logging reliability and the active-plan context. A strong-looking trend with weak food data should not automatically trigger a calorie recommendation, and complete food logs with only one or two weights should not be treated as a mature metabolism estimate.',
        ],
      },
    ],
    conclusion: [
      'Use the scale as a repeated measurement tool, not a daily verdict. Consistent conditions and distributed observations make the trend more useful, while enough time and reliable food data make the interpretation more defensible. React to the pattern only after the pattern has had a chance to exist.',
    ],
  },
  {
    slug: WAVE_A_ARTICLE_SLUGS[3],
    pillarKey: ARTICLE_PILLAR_KEYS.TARGETS_METABOLISM,
    category: 'Planning phases',
    title: 'Manual macro targets vs calculator recommendations: when each makes sense',
    readTime: '7 min read',
    excerpt: 'A calculator recommendation is a starting model. A manual target is a user-owned plan. The right choice depends on why the target exists, how defensible it is, and what evidence you plan to use to review it.',
    publishedAt: '2026-08-24',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['mifflin1990', 'frankenfield2005', 'morton2018', 'aragon2017']),
    relatedSlugs: [
      'how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong',
      'when-to-adjust-your-targets-and-when-to-stay-the-course',
      'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent',
    ],
    introduction: [
      'A calculator can give you a coherent starting target when you do not already have a plan. It cannot know every reason you might intentionally choose a different target. A manual target may come from prior experience, a coach, sport requirements, food preference, a maintenance experiment, or simply a decision to prioritize a different macro split while keeping calories similar.',
      'The important distinction is ownership. fitmacros can calculate a recommendation and compare it with the active target, but it should not silently replace a deliberate manual plan just because the formula produces a different answer.',
    ],
    sections: [
      {
        heading: 'What a calculator recommendation is good for',
        paragraphs: [
          'A recommendation is useful when you need a consistent starting point. fitmacros begins with profile information, estimates resting energy needs using Mifflin-St Jeor, applies an activity assumption, and derives a starting calorie and macro plan. That creates a defensible default without pretending the estimate is a direct measurement.',
          'Predictive equations have individual error, so their value is not that they are perfect. Their value is that they provide a transparent first hypothesis that can later be reviewed against real execution and trend evidence.',
        ],
      },
      {
        heading: 'What a manual target is good for',
        paragraphs: [
          'A manual target makes sense when there is a clear reason to own the plan directly. Maybe you are continuing a target that has already been working, following a qualified coach, keeping calories stable while changing macro distribution, or running a deliberate experiment that you want to evaluate over a defined period.',
          'Manual does not automatically mean better. It means the source of authority is the user or their chosen plan rather than the app recommendation. That makes documentation and later review more important, because the app should evaluate what was actually chosen rather than pretending the recommendation was active all along.',
        ],
      },
      {
        heading: 'Worked example: same calories, different macro priorities',
        paragraphs: [
          'Suppose the calculator recommends 2,300 kcal with 150 g protein, 270 g carbohydrate, and 70 g fat. A user may prefer 2,300 kcal with 170 g protein, 230 g carbohydrate, and about 78 g fat because higher protein fits their food preferences and resistance-training routine better. The calorie plan is similar, but the macro ownership is different.',
          'That manual split is not automatically more scientific than the recommendation, and the calculator is not automatically more correct. The useful questions are whether the totals are internally coherent, whether the plan is sustainable, whether the protein target is within a defensible evidence-informed range for the person’s context, and whether later execution supports keeping it.',
        ],
      },
      {
        heading: 'Decision framework: recommendation or manual ownership?',
        paragraphs: [
          'Choose the source of the target based on what information you already have and how you intend to review it.',
        ],
        bullets: [
          'Use the calculator recommendation when you need a transparent starting point and do not have a stronger existing plan.',
          'Use a manual target when you have a clear reason to preserve a different plan and understand that you are taking ownership of that choice.',
          'Keep calories and macros internally consistent rather than changing individual macros without noticing the calorie effect.',
          'Record meaningful target changes so past days can be evaluated against the plan that existed at the time.',
          'Review the active plan using actual execution and trend evidence rather than switching back and forth whenever the recommendation differs.',
        ],
      },
      {
        heading: 'What would change the conclusion?',
        paragraphs: [
          'A manual target that was reasonable when it was created can become less appropriate after a meaningful body-weight change, a new training phase, a different goal, or evidence that the plan is not producing the intended result despite consistent execution. A calculator recommendation can also become less persuasive when several weeks of reliable personal data support a different maintenance or phase target.',
          'The source of the target is therefore not permanent authority. Both calculator and manual plans should remain reviewable. What changes is who owns the decision and what evidence is required before replacing it.',
        ],
      },
      {
        heading: 'Common mistakes with manual and recommended targets',
        paragraphs: [
          'One mistake is assuming a formula is objective enough to override every real-world observation. Another is assuming a manual target is protected from review simply because it was chosen deliberately. A third is changing calories manually while leaving macro grams untouched even when the macro calories no longer match the intended total.',
          'It is also easy to compare historical adherence against today’s manual target after the plan has changed. That can rewrite the meaning of old days and make a successful prior phase look like poor adherence under the new target.',
        ],
      },
      {
        heading: 'When not to act',
        paragraphs: [
          'Do not replace a working manual plan solely because a calculator gives a different number, and do not ignore a clearly problematic plan simply because it is “user-owned.” Avoid repeated target switching when there has not been enough time or reliable execution to evaluate the current choice.',
          'Individualized medical nutrition needs, pregnancy, eating-disorder concerns, or other clinically significant situations are outside the role of a general calculator. A manual target in those contexts should not be treated as safer merely because it bypasses the app recommendation.',
        ],
      },
      {
        heading: 'How fitmacros preserves target ownership',
        paragraphs: [
          'fitmacros keeps the recommended target and the active target conceptually separate. The engine can identify that the active plan differs from the recommendation, use that difference as context, and later surface reasons to review the plan without silently applying a replacement.',
          'That separation also improves historical analysis. When a manual target becomes active, daily snapshots can preserve the plan that governed each day so later insights evaluate execution against the target that actually existed rather than today’s recommendation.',
        ],
      },
    ],
    conclusion: [
      'Use a calculator recommendation as a transparent starting model. Use a manual target when you have a clear reason to own a different plan. In both cases, keep the target reviewable, preserve its historical context, and let reliable execution and trend evidence determine whether the next change is justified.',
    ],
  },
  {
    slug: WAVE_A_ARTICLE_SLUGS[4],
    pillarKey: ARTICLE_PILLAR_KEYS.TARGETS_METABOLISM,
    category: 'Nutrition fundamentals',
    title: 'What observed TDEE means — and when you should not trust it yet',
    readTime: '8 min read',
    excerpt: 'Observed TDEE can personalize a formula with real tracking evidence, but only when intake and weight data are mature enough. Weak coverage should send the analysis back to the formula baseline, not create false precision.',
    publishedAt: '2026-08-24',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['hall2012', 'hallGuo2017', 'burrows2019DietaryAssessment', 'selfWeighing2016']),
    relatedSlugs: [
      'how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong',
      'how-to-read-a-weight-trend-without-overreacting-to-daily-scale-changes',
      'why-incomplete-food-logging-should-lower-confidence-not-count-as-failed-adherence',
      'when-to-adjust-your-targets-and-when-to-stay-the-course',
    ],
    introduction: [
      'Formula TDEE estimates expenditure from profile information and an activity assumption. Observed TDEE tries to answer a more personal question: given the intake you recorded and the direction of body-weight change across a meaningful period, what level of daily expenditure appears broadly consistent with that evidence?',
      'That can be useful, but it is not a direct measurement of metabolism. It depends on self-reported intake, weight observations, time, and simplifying energy-balance assumptions. fitmacros therefore treats observed TDEE as guarded evidence rather than a number that automatically replaces the formula estimate.',
    ],
    sections: [
      {
        heading: 'The basic intuition behind observed TDEE',
        paragraphs: [
          'If body weight is broadly stable across a mature period and average intake is reliably logged, average intake can provide evidence about the level of expenditure that was compatible with that period. If weight is trending down, expenditure would generally need to be higher than average intake; if weight is trending up, expenditure would generally be lower than average intake, subject to the limitations of the model and the data.',
          'This is an inference from energy balance, not a calorimetry measurement. Body composition changes are dynamic, intake records contain error, and short-term weight movement includes components other than body fat. The estimate is useful only when the uncertainty is treated as part of the result.',
        ],
      },
      {
        heading: 'Worked example: stable trend versus incomplete evidence',
        paragraphs: [
          'Consider a 21-day review where food is logged on nearly every day, the average recorded intake is about 2,450 kcal, and weight measurements are spread across the beginning, middle, and end of the period. If the weight trend is broadly stable, an observed estimate near the recorded intake may be a useful supporting clue that true maintenance is in that neighborhood.',
          'Now keep the same scale pattern but remove a third of the food logs, including several restaurant dinners. The observed estimate becomes much weaker because the average logged intake is no longer a credible representation of total intake. A stable scale cannot repair missing food data. The correct result may be “insufficient evidence,” even though the formula TDEE remains available as a starting baseline.',
        ],
      },
      {
        heading: 'Why the weight window needs distribution, not just volume',
        paragraphs: [
          'Ten weigh-ins taken during the first four days do not describe what happened across a three-week period. A useful observed-TDEE window needs observations on both sides of the period so the model can compare an early weight level with a later one.',
          'fitmacros therefore checks whether weight entries are distributed through the evidence window rather than simply counting how many exist. It also checks that enough time separates the early and late observations. The goal is to prevent a dense cluster of measurements from creating the appearance of a mature trend.',
        ],
      },
      {
        heading: 'Decision framework: when observed TDEE earns more trust',
        paragraphs: [
          'Observed TDEE becomes more useful when several conditions agree.',
        ],
        bullets: [
          'The review window is long enough to contain more than a few days of short-term noise.',
          'Enough days have credible food logs and logging coverage is strong enough to use average intake.',
          'Weight entries are numerous enough and distributed across the early and late parts of the window.',
          'The active target and historical context are known well enough to interpret execution through the period.',
          'There were no extreme target or physiology-context shifts that make one combined estimate misleading.',
          'The resulting estimate is physiologically plausible and consistent enough with the rest of the evidence to be used as supporting information.',
        ],
      },
      {
        heading: 'What would change the conclusion?',
        paragraphs: [
          'A weak observed estimate can become usable after a later window with better logging and more distributed weigh-ins. An apparently strong estimate can also lose relevance after a major body-weight change, a new training routine, a different activity pattern, or a calorie-target change that materially alters the evidence context.',
          'The formula estimate also remains useful when observed evidence is temporarily poor. That is not a step backward. A stable starting model is preferable to a personalized-looking number built from incomplete data.',
        ],
      },
      {
        heading: 'Common mistakes with observed TDEE',
        paragraphs: [
          'The first mistake is treating the number as a direct metabolic measurement. The second is calculating it from a short window with sparse weights. The third is trusting average logged intake when several days are partial or missing. The fourth is assuming the estimate should automatically become the new calorie target.',
          'Another mistake is reading a difference from formula TDEE as proof that the formula was “wrong.” Formula and observed estimates answer different questions. One is a starting prediction from profile data; the other is an inference from tracked behavior and weight change. Each has different failure modes.',
        ],
      },
      {
        heading: 'When not to act',
        paragraphs: [
          'Do not change calories based on observed TDEE when logging coverage is weak, weigh-ins are sparse, the window is too short, or recent changes make the evidence internally inconsistent. Do not use a seemingly precise estimate to justify aggressive calorie changes when the underlying inputs are noisy.',
          'Observed TDEE is also not a diagnostic tool for unexplained fatigue, rapid weight change, endocrine concerns, or other medical questions. Those situations require appropriate clinical evaluation rather than increasingly elaborate self-tracking arithmetic.',
        ],
      },
      {
        heading: 'How fitmacros guards observed TDEE',
        paragraphs: [
          'The current engine requires a mature evidence window, sufficient logged-day volume, adequate logging coverage, usable actual-intake reliability, enough weight entries, early and late weight representation, elapsed time between those windows, and a plausible final estimate. If those checks fail, observed TDEE remains unavailable and formula TDEE stays the effective baseline.',
          'Even when an observed estimate becomes available, fitmacros assigns confidence and limits how it can be used. It may become context or supporting evidence, and higher-confidence results can inform scenario planning, but observed TDEE cannot automatically override formula TDEE or trigger a target change by itself.',
        ],
      },
    ],
    conclusion: [
      'Observed TDEE is most useful when it makes the model more personal without pretending the data is perfect. Trust it more when intake coverage, weight distribution, time, and plausibility checks all support the same story. When they do not, returning to the formula baseline is a feature of the guardrail, not a failure of the system.',
    ],
  },
  {
    slug: WAVE_A_ARTICLE_SLUGS[5],
    pillarKey: ARTICLE_PILLAR_KEYS.PLANNING_TRENDS,
    category: 'Planning phases',
    title: 'Why historical targets matter when reviewing old food logs',
    readTime: '7 min read',
    excerpt: 'A past day should be judged against the target that was active on that day. Applying today’s calories and macros to old logs can rewrite the meaning of an earlier phase and create false adherence problems.',
    publishedAt: '2026-08-24',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['hall2012', 'burke2011']),
    relatedSlugs: [
      'manual-macro-targets-vs-calculator-recommendations-when-each-makes-sense',
      'when-to-adjust-your-targets-and-when-to-stay-the-course',
      'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent',
      'cutting-vs-bulking-vs-maintenance-how-to-choose-and-how-long-to-stay',
    ],
    introduction: [
      'Tracking history only makes sense if the plan has history too. If you were eating against a 2,400-calorie maintenance target in June and later changed to a 2,050-calorie cut, a 2,300-calorie day from June should not suddenly be labeled 250 calories over target just because today’s plan is lower.',
      'fitmacros treats the target as part of the context of each day. Where historical target snapshots exist, old logs can be evaluated against the calorie and macro plan that actually governed them instead of being reinterpreted through the latest target.',
    ],
    sections: [
      {
        heading: 'Targets are time-dependent context',
        paragraphs: [
          'A calorie or macro target is not a permanent property of a food log. It is a plan that applies during a particular period. Goals change, body weight changes, training phases change, and users may deliberately switch between recommended and manual targets.',
          'If the target changes but historical analysis keeps only the newest value, the app loses the ability to answer a basic question: “How closely did I follow the plan I had at the time?” That makes old adherence metrics less trustworthy even if the food entries themselves are perfectly preserved.',
        ],
      },
      {
        heading: 'Worked example: a mid-month target change',
        paragraphs: [
          'Suppose August 1–15 uses a 2,300-calorie target. On August 16, the user intentionally changes to 2,050 kcal. An August 10 intake of 2,250 kcal was 50 calories below the active plan. An August 20 intake of 2,250 kcal was 200 calories above the new plan.',
          'If a history screen later compares both days with the current 2,050-calorie target, August 10 is falsely rewritten from “slightly below target” to “200 calories over.” The food did not change. The target context did. A historical snapshot prevents that reinterpretation.',
        ],
      },
      {
        heading: 'Calories are not the only target that can change',
        paragraphs: [
          'The same problem applies to protein, carbohydrate, fat, and goal phase. A user may keep calories stable but raise protein and lower carbohydrate. A past day should be assessed against the macro split that existed then, not the split that exists now.',
          'Historical physiology context can matter too. When a product uses a current TDEE or profile estimate to interpret old behavior, later changes in weight or activity can make the historical comparison misleading. fitmacros therefore treats daily target and physiology snapshots as part of the context coverage for a range.',
        ],
      },
      {
        heading: 'Decision framework: what to use when reviewing an old day',
        paragraphs: [
          'A historical review should resolve context in this order.',
        ],
        bullets: [
          'Use the target snapshot attached to that day when it exists.',
          'Use the physiology or TDEE context attached to the day when the analysis depends on those values.',
          'If a historical snapshot is missing, make the fallback visible rather than pretending the original plan is known.',
          'Reduce confidence in range-level conclusions when a large share of days lack their original context.',
          'Do not compare days from different target phases as though one target governed the entire period.',
        ],
      },
      {
        heading: 'What would change the conclusion?',
        paragraphs: [
          'A day that looks poorly aligned under the current target may become well aligned once its historical target is restored. The reverse can also happen: a day that appears fine under a higher current maintenance target may have been meaningfully above a lower cut target at the time.',
          'Range-level conclusions can also change when the analysis is split around a target transition. Instead of asking whether the whole month averaged close to one target, it may be more informative to evaluate the first phase against its target and the second phase against the new one.',
        ],
      },
      {
        heading: 'Common mistakes in historical review',
        paragraphs: [
          'The most common mistake is applying today’s target retrospectively to every past day. Another is averaging a month across a major target change without preserving which days belonged to which plan. A third is assuming that missing historical target data can be reconstructed perfectly from memory.',
          'It is also easy to compare an old food log with a new calculator recommendation and conclude that the earlier plan was wrong. The recommendation may have changed because the profile, body weight, activity selection, or goal changed. Historical analysis should describe the plan that existed before judging whether it was effective.',
        ],
      },
      {
        heading: 'When not to act',
        paragraphs: [
          'Do not make a strong adherence or coaching judgment about an old period when most historical target context is missing. A fallback to today’s target may be necessary for display, but it should not be treated as equivalent to the original snapshot.',
          'Do not rewrite past targets simply to make the historical chart look cleaner. If the old plan was imperfect, preserving it is still more useful because it allows later review to distinguish what was planned from what actually happened.',
        ],
      },
      {
        heading: 'How fitmacros preserves historical target context',
        paragraphs: [
          'fitmacros daily context prefers the target snapshot stored with each day and falls back to the current active target only when a historical snapshot is unavailable. The engine also tracks target-snapshot coverage across a range, so missing context can reduce confidence instead of disappearing silently.',
          'Behavior analysis then uses those per-day targets for calorie and macro comparisons. This lets a range contain legitimate target changes without pretending every day shared the newest target. The result is a more honest separation between historical plan, historical execution, and today’s plan.',
        ],
      },
    ],
    conclusion: [
      'Food history without target history can rewrite the meaning of old days. Preserve the target that was active when the log was created, make fallbacks visible when that context is missing, and evaluate each phase against the plan that actually existed at the time.',
    ],
  },
];
