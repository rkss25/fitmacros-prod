import { DEFAULT_ARTICLE_METHODOLOGY_KEY } from './articleMethodology.js';
import { ARTICLE_PILLAR_KEYS } from './articlePillars.js';
import { getSourceReferences } from './sourceReferenceRegistry.js';

export const WAVE_B_ARTICLE_SLUGS = Object.freeze([
  'plateau-water-weight-or-logging-noise-what-to-check-before-changing-calories',
  'protein-is-on-target-but-calories-are-not-how-macro-crowding-happens',
  'how-to-build-repeat-meals-without-eating-the-exact-same-thing-every-day',
  'a-30-day-macro-review-what-to-look-at-before-changing-your-plan',
]);

export const waveBArticles = [
  {
    slug: WAVE_B_ARTICLE_SLUGS[0],
    pillarKey: ARTICLE_PILLAR_KEYS.PLANNING_TRENDS,
    category: 'Adjustments',
    title: 'Plateau, water weight, or logging noise: what to check before changing calories',
    readTime: '7 min read',
    excerpt: 'A flat scale does not automatically mean your calorie target has stopped working. Check trend maturity, logging coverage, recent routine changes, and target execution before changing the plan.',
    publishedAt: '2026-08-24',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['hall2012', 'hallGuo2017', 'shiose2022GlycogenHydration', 'burrows2019DietaryAssessment', 'selfWeighing2016']),
    relatedSlugs: [
      'how-to-read-a-weight-trend-without-overreacting-to-daily-scale-changes',
      'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent',
      'when-to-adjust-your-targets-and-when-to-stay-the-course',
      'a-30-day-macro-review-what-to-look-at-before-changing-your-plan',
    ],
    introduction: [
      'When progress appears to stall, the first job is not to cut more calories. It is to work out what the evidence can actually distinguish. A flat short-term scale trend can come from a real mismatch between intake and expenditure, incomplete food logging, ordinary water and glycogen variation, a recent change in routine, or simply a review window that is still too noisy.',
      'fitmacros treats a plateau as a diagnosis problem before it becomes an adjustment problem. The useful sequence is to verify the plan, verify the execution data, verify the weight evidence, and only then decide whether the target deserves to change.',
    ],
    sections: [
      {
        heading: 'Start by defining what you mean by a plateau',
        paragraphs: [
          'A few unchanged scale readings are not enough to establish that a plan has stopped producing the intended result. Body weight moves with hydration, glycogen, gastrointestinal contents, recent meals, training stress, and other short-term factors. The energy-balance relationship is real, but the scale is a noisy observation of it rather than a direct daily readout of body-fat change.',
          'For tracking purposes, a plateau is more useful when it describes a mature trend that remains inconsistent with the intended direction despite a review window with credible food and weight data. That definition deliberately leaves room for uncertainty instead of turning every quiet week into a calorie cut.',
        ],
      },
      {
        heading: 'Worked example: the same flat scale, three different explanations',
        paragraphs: [
          'Case 1 — water-weight noise: a user follows the same plan but has several higher-sodium meals, harder training sessions, and fewer normal-morning weigh-ins. Body weight is flat or slightly higher for eight days. Because the window is short and the measurement conditions changed, the evidence does not yet support a target reduction.',
          'Case 2 — logging noise: another user shows a flat three-week trend, but weekend dinners and drinks are frequently incomplete. The logged average looks close to target only because some intake is missing. The scale may be telling the truth while the intake average is not complete enough to explain it.',
          'Case 3 — possible target mismatch: a third user has strong logging coverage, intake repeatedly close to the active target, distributed weigh-ins, no recent target change, and a mature trend that remains clearly inconsistent with the goal. This is the case where a target review becomes much more defensible.',
        ],
      },
      {
        heading: 'Decision framework: check these four layers in order',
        paragraphs: [
          'Changing calories is the last step in the diagnosis, not the first.',
        ],
        bullets: [
          'Plan context: confirm the active target, goal phase, and whether the target changed during the review window.',
          'Execution evidence: check whether food logging is complete enough that average intake is believable and whether intake was actually close to target.',
          'Weight evidence: use a trend built from distributed weigh-ins rather than one or two unusually high or low readings.',
          'Noise and disruption: identify travel, illness, training changes, unusual eating patterns, or other factors that make the window harder to interpret.',
        ],
      },
      {
        heading: 'What would change the conclusion?',
        paragraphs: [
          'Better logging can change a supposed plateau into an execution problem. More distributed weigh-ins can turn a flat-looking week into a downward longer trend. A new target introduced halfway through the window can mean the older data should not be treated as evidence about the new plan at all.',
          'The opposite can happen too. If the next two weeks preserve strong logging coverage and close target execution while the mature trend remains inconsistent with the goal, the case for reviewing the target becomes stronger. The conclusion should become more confident because the evidence improved, not because frustration increased.',
        ],
      },
      {
        heading: 'Common mistakes before changing calories',
        paragraphs: [
          'The first mistake is comparing one morning with another and calling the difference a plateau. The second is assuming unlogged food was not eaten. The third is mixing days from different target phases into one average. The fourth is responding to uncertainty by making several changes at once, such as reducing calories while adding large amounts of cardio and changing meal structure.',
          'Those responses make the next review harder to interpret. A small, controlled change after a reliable window produces more useful evidence than a dramatic reset made during a noisy one.',
        ],
      },
      {
        heading: 'When not to act',
        paragraphs: [
          'Hold the target when the review window is dominated by incomplete logs, sparse weigh-ins, a recent calorie change, travel, illness, unusually hard training, or other temporary disruption. Holding does not mean the target is proven correct. It means the evidence is not yet good enough to justify changing it confidently.',
          'Also avoid increasingly aggressive self-directed calorie reductions when symptoms, pregnancy, an eating disorder, medication effects, or another medical concern changes the nutrition question. Those situations require individualized professional guidance rather than a tighter app target.',
        ],
      },
      {
        heading: 'How fitmacros distinguishes plateau from noise',
        paragraphs: [
          'fitmacros combines historical target context, logging reliability, actual-versus-target execution, weight-trend maturity, and guarded observed-TDEE evidence. Weakness in one layer lowers confidence in the final interpretation instead of being silently ignored.',
          'That is why “gather more evidence” and “hold” are valid outcomes. The purpose of the review is not to manufacture a calorie adjustment. It is to decide whether the current evidence can distinguish a plan problem from execution or measurement noise.',
        ],
      },
    ],
    conclusion: [
      'Before changing calories, make sure the plateau is visible in a mature trend and that the intake data is complete enough to explain it. If the evidence is weak, improve the window. If execution is strong and the trend still conflicts with the goal, then review the target with a small, explainable change.',
    ],
  },
  {
    slug: WAVE_B_ARTICLE_SLUGS[1],
    pillarKey: ARTICLE_PILLAR_KEYS.MEALS_MACROS,
    category: 'Macro tradeoffs',
    title: 'Protein is on target but calories are not: how macro crowding happens',
    readTime: '6 min read',
    excerpt: 'Hitting protein does not guarantee the full calorie plan is aligned. Fat and carbohydrate choices can crowd the remaining budget even when protein is exactly where you want it.',
    publishedAt: '2026-08-24',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['morton2018', 'helms2014Protein', 'aragon2017']),
    relatedSlugs: [
      'how-much-protein-do-you-actually-need-per-day',
      'meal-prep-for-macro-tracking-the-approach-that-actually-saves-time',
      'how-to-build-repeat-meals-without-eating-the-exact-same-thing-every-day',
      'manual-macro-targets-vs-calculator-recommendations-when-each-makes-sense',
    ],
    introduction: [
      'Protein can be on target while the overall calorie plan is still crowded. That is not a contradiction. Protein, carbohydrate, and fat all contribute energy, and the remaining calorie budget depends on the combination of all three rather than on whether one macro is perfect.',
      'The practical fix is not to treat protein as the only success metric. Keep protein as an anchor when it is appropriate for the plan, then look at which foods and portions are consuming the remaining calories and whether the tradeoff matches your preferences and goal.',
    ],
    sections: [
      {
        heading: 'Why macro crowding happens',
        paragraphs: [
          'Protein, carbohydrate, and fat all contribute energy. That means a meal can deliver an appropriate amount of protein while also carrying enough added fat, carbohydrate, or both to use a large share of the day’s calorie target.',
          'Crowding is not evidence that fat or carbohydrate is inherently bad. It simply describes a planning constraint: once one combination of foods uses the available calories, there is less room for later meals. The useful question is whether the distribution supports the foods, training, hunger, and flexibility you actually want.',
        ],
      },
      {
        heading: 'Worked example: protein is perfect, but the remaining budget disappears',
        paragraphs: [
          'Suppose the active plan is 2,100 kcal with 150 g protein. By late afternoon, a user has logged 120 g protein and 1,750 kcal. Protein is progressing well, but only 350 kcal remain for dinner and the final 30 g protein. A lean protein serving can fit, but a restaurant meal with oil, sauce, bread, or a large carbohydrate side may push calories well beyond the plan.',
          'Now compare a different day at the same protein intake. The user reaches 120 g protein on 1,400 kcal by choosing a leaner protein source at lunch and a smaller added-fat portion. The remaining 700 kcal creates much more flexibility for dinner. Protein did not change; the surrounding macro and food choices changed the available space.',
        ],
      },
      {
        heading: 'Decision framework: find the crowded macro instead of blaming the last meal',
        paragraphs: [
          'When calories are running ahead of plan, review the day from the largest structural contributors rather than automatically cutting the final meal.',
        ],
        bullets: [
          'Check whether protein is already close to target and whether additional protein is actually necessary.',
          'Look for energy-dense added fats such as oils, dressings, cheese, nut butters, or large portions of higher-fat protein foods.',
          'Check carbohydrate portions that may be larger than intended, especially when several starches, drinks, snacks, or desserts stack together.',
          'Identify foods that combine substantial fat and carbohydrate, because they can consume calories quickly without looking unusually large by volume.',
          'Choose the smallest substitution or portion change that creates the flexibility you need rather than redesigning the entire day.',
        ],
      },
      {
        heading: 'What would change the conclusion?',
        paragraphs: [
          'If the calorie target itself is too low for the intended goal or was manually chosen for reasons the current review has not considered, the issue may not be crowding at all. The same meal pattern can look crowded under one plan and completely reasonable under another.',
          'The conclusion also changes when the user deliberately prioritizes a higher-fat or higher-carbohydrate pattern. Macro distribution can vary while total calories and protein remain appropriate. The point is not to force one ideal split; it is to make the tradeoff visible so the active plan is internally coherent and sustainable.',
        ],
      },
      {
        heading: 'Common mistakes when protein is the only number you watch',
        paragraphs: [
          'One mistake is assuming that a high-protein label makes a food automatically easy to fit. Another is repeatedly adding protein snacks after the protein target is already effectively covered. A third is treating the final meal as the problem when breakfast, lunch, sauces, and snacks already consumed most of the calorie budget.',
          'It is also easy to respond by pushing fat or carbohydrate extremely low. That is not required to solve ordinary crowding. In many cases, a modest portion adjustment or leaner swap in one meal creates enough space without making the plan rigid.',
        ],
      },
      {
        heading: 'When not to act',
        paragraphs: [
          'Do not redesign macros around a single unusual meal or social event. Look for repeatable patterns across normal days. If the apparent crowding is caused by incomplete or inaccurate logging, improve the entries before drawing conclusions from the remaining budget.',
          'If nutrition needs are affected by a medical condition, pregnancy, an eating disorder, or another clinical situation, generalized macro tradeoff guidance is not a substitute for individualized professional advice.',
        ],
      },
      {
        heading: 'How fitmacros interprets macro tradeoffs',
        paragraphs: [
          'fitmacros keeps calorie and macro targets visible together so one successful macro does not hide a conflicting full-day pattern. Guidance can recognize that protein is on target while calories are high, then look at the remaining fat and carbohydrate budget instead of simply praising the protein result.',
          'The product also respects manual target ownership. If a user intentionally chose a different macro split, the job is to evaluate execution against that active plan and explain the tradeoff rather than silently replacing it with the calculator recommendation.',
        ],
      },
    ],
    conclusion: [
      'Protein is an anchor, not the whole plan. When calories are crowded, keep the useful protein structure and look at the foods, portions, and macro combinations consuming the remaining budget. Small changes usually preserve more flexibility than rebuilding the day around one number.',
    ],
  },
  {
    slug: WAVE_B_ARTICLE_SLUGS[2],
    pillarKey: ARTICLE_PILLAR_KEYS.MEALS_MACROS,
    category: 'Meal systems',
    title: 'How to build repeat meals without eating the exact same thing every day',
    readTime: '6 min read',
    excerpt: 'Repeat meals work best as templates, not identical plates. Keep a stable protein anchor and swap compatible carbohydrate, fat, produce, and flavor modules around it.',
    publishedAt: '2026-08-24',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['ducrot2017', 'burke2011', 'burke2012']),
    relatedSlugs: [
      'meal-prep-for-macro-tracking-the-approach-that-actually-saves-time',
      'how-much-protein-do-you-actually-need-per-day',
      'protein-is-on-target-but-calories-are-not-how-macro-crowding-happens',
      'why-most-macro-trackers-quit-in-week-three-and-how-to-not-be-one-of-them',
    ],
    introduction: [
      'A repeat meal does not need to mean eating the same recipe every day. The more useful model is a template: keep the parts that make logging and planning easy, then swap compatible ingredients inside known calorie and macro ranges.',
      'This approach reduces decision friction without demanding food monotony. It also makes the tracking data easier to interpret because the structure stays familiar even when the exact foods change.',
    ],
    sections: [
      {
        heading: 'Build the template around a protein anchor',
        paragraphs: [
          'Start with a protein source whose portion is easy to repeat: chicken, fish, lean meat, tofu, Greek yogurt, eggs plus egg whites, or another food that fits the user’s diet and preferences. The anchor does not have to be identical every day; it needs a predictable role in the meal.',
          'Then add modules around it: a carbohydrate base, a fat source, vegetables or fruit, and flavor components. The template becomes “protein + carbohydrate + produce + optional fat” rather than “the same chicken-and-rice container forever.”',
        ],
      },
      {
        heading: 'Worked example: one lunch template, four different meals',
        paragraphs: [
          'Imagine a lunch template designed around roughly 35–45 g protein. Version one uses grilled chicken, rice, vegetables, and a measured sauce. Version two swaps rice for potatoes. Version three uses a lean beef portion with a smaller added-fat allowance. Version four uses tofu or another plant protein and adjusts the supporting portions to keep the meal in a similar calorie range.',
          'The meals are not nutritionally identical, and they do not need to be. The value is that the user already knows the approximate role of each component. When one swap adds more fat, another module can become smaller. When the protein source is leaner, there may be more room for sauce, avocado, or another preference.',
        ],
      },
      {
        heading: 'Decision framework: choose modules by the gap you need to fill',
        paragraphs: [
          'Use the remaining daily targets to decide which version of the template fits best.',
        ],
        bullets: [
          'If protein is low, choose the higher-protein anchor before adding extra snacks later.',
          'If calories are tight but protein still needs attention, prefer a leaner anchor and lighter added-fat module.',
          'If training or preference calls for more carbohydrate, increase the carbohydrate module while keeping the rest of the meal predictable.',
          'If the day has room for more fat, use the richer sauce, cheese, nuts, avocado, or cooking fat you actually enjoy rather than treating those foods as mistakes.',
          'If the remaining budget is already crowded, simplify the meal instead of trying to make every module large at once.',
        ],
      },
      {
        heading: 'What would change the conclusion?',
        paragraphs: [
          'A template should change when the active targets change, when the meal no longer fits the user’s routine, or when repeated use creates boredom that makes the system harder to maintain. Consistency is useful only while the template continues to reduce friction.',
          'It should also change when portion assumptions prove unreliable. If restaurant versions, sauces, or batch recipes vary widely, a supposedly repeatable meal may need more precise entries or a narrower set of components before its saved values are trustworthy.',
        ],
      },
      {
        heading: 'Common mistakes that turn repeat meals into rigidity',
        paragraphs: [
          'The first mistake is freezing every ingredient because one version happened to fit once. The second is saving a meal before its portions are stable, then reusing inaccurate nutrition repeatedly. The third is preparing a full week of identical food even when the user already knows boredom will make later meals less appealing.',
          'Another mistake is creating too many templates. If breakfast has twelve nearly identical saved versions, the system becomes another decision burden. A small number of dependable templates with clear swap rules is easier to use and maintain.',
        ],
      },
      {
        heading: 'When not to act',
        paragraphs: [
          'Do not force repeat meals when variety is important to the user or when social, cultural, family, or work routines make fixed templates unrealistic. The goal is to reduce friction, not to standardize eating for its own sake.',
          'Also avoid treating a saved meal as nutritionally exact when the underlying ingredients or portions change materially. A template is useful because it is close enough to the real meal to support decisions; once the gap becomes large, update the entry.',
        ],
      },
      {
        heading: 'How fitmacros supports repeat meals without requiring repetition',
        paragraphs: [
          'fitmacros meal templates are designed to make known structures reusable. A user can save the meals that actually recur, adjust portions or components when needed, and use the resulting pattern to make logging faster without pretending every meal must be identical.',
          'That supports the broader fitmacros execution philosophy: reduce avoidable friction so the data becomes more complete, then use the better data to make calmer decisions about targets and trends.',
        ],
      },
    ],
    conclusion: [
      'Build repeat meals as flexible templates: a stable anchor, a few swappable modules, and portions you can update when the day calls for something different. The best repeat meal is not the one you can copy forever; it is the one that stays easy enough to use and accurate enough to trust.',
    ],
  },
  {
    slug: WAVE_B_ARTICLE_SLUGS[3],
    pillarKey: ARTICLE_PILLAR_KEYS.PLANNING_TRENDS,
    category: 'Review windows',
    title: 'A 30-day macro review: what to look at before changing your plan',
    readTime: '8 min read',
    excerpt: 'A useful 30-day review looks at coverage, actual intake, weight trend, recurring execution patterns, and target changes before deciding what the next plan should be.',
    publishedAt: '2026-08-24',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['hall2012', 'burke2011', 'burrows2019DietaryAssessment', 'selfWeighing2016']),
    relatedSlugs: [
      'when-to-adjust-your-targets-and-when-to-stay-the-course',
      'plateau-water-weight-or-logging-noise-what-to-check-before-changing-calories',
      'why-historical-targets-matter-when-reviewing-old-food-logs',
      'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent',
    ],
    introduction: [
      'A 30-day review should not be a scorecard that compresses a month into one adherence percentage. Its job is to reconstruct what plan was active, how completely execution was observed, what the weight trend actually did, and which patterns repeated often enough to matter.',
      'Thirty days is a practical review window for fitmacros, not a claim that every physiology or coaching decision needs exactly one month. The useful part is the structure: enough time to see recurring behavior while preserving day-level context and uncertainty.',
    ],
    sections: [
      {
        heading: 'Step 1: establish coverage before judging outcomes',
        paragraphs: [
          'Start with the evidence you actually have. How many days contain reasonably complete food logs? Are missing days random, or do they cluster around weekends, travel, restaurant meals, or other high-friction situations? How many useful weigh-ins are distributed through the month?',
          'Coverage is not the same as adherence. An unlogged Saturday should not automatically count as a failed calorie day because the intake is unknown. But it should reduce confidence in claims about the month’s average intake. A good review makes that uncertainty visible before calculating a conclusion.',
        ],
      },
      {
        heading: 'Step 2: reconstruct the plan that was active on each day',
        paragraphs: [
          'A 30-day window can contain more than one plan. Calories may change mid-month, a macro split may be edited, or the user may move from a cut into maintenance. Historical target snapshots prevent the later plan from rewriting the meaning of earlier days.',
          'If target context is missing for part of the month, note the fallback instead of pretending every comparison is equally reliable. Range-level interpretation should become more cautious as historical context coverage declines.',
        ],
      },
      {
        heading: 'Worked example: one month, two very different stories',
        paragraphs: [
          'User A has 27 credible food-log days, 18 distributed weigh-ins, and one stable 2,200-calorie target across the month. Average intake on credible days is close to target, but the mature weight trend is broadly flat despite a planned loss phase. That pattern supports a target review more strongly than a short noisy week would.',
          'User B also has a flat monthly scale result, but only 16 days have credible food logs and most missing days are weekends. The logged average is near target, yet the intake evidence is incomplete in a systematic part of the routine. The useful next action is to improve weekend coverage and execution before assuming the calorie target is wrong.',
        ],
      },
      {
        heading: 'Step 3: separate averages from recurring patterns',
        paragraphs: [
          'Averages are helpful, but they can hide the behavior that created them. A month can average close to target while weekdays are consistently low and weekends consistently high. Protein can average well while several low-protein days repeatedly create the same dinner-time catch-up problem.',
          'Look for repeatable structure: which days are hardest to log, which meals crowd calories, whether protein is routinely left until late, whether travel disrupts the plan, and whether saved meals or templates make some days much easier than others. Those patterns often suggest a smaller operational fix than changing the target itself.',
        ],
      },
      {
        heading: 'Decision framework: what should the next 30 days change?',
        paragraphs: [
          'Choose the next action based on the weakest link in the evidence chain.',
        ],
        bullets: [
          'If coverage is weak, improve logging reliability before making a strong target judgment.',
          'If coverage is strong but execution is consistently away from target, simplify the plan or address the recurring execution pattern first.',
          'If execution is strong and the mature trend is inconsistent with the intended goal, review the calorie target or other plan assumptions.',
          'If the trend is aligned with the goal and the plan is sustainable, hold rather than changing something merely because a review date arrived.',
          'If the month contains a major target transition, evaluate the phases separately instead of forcing one average across both.',
        ],
      },
      {
        heading: 'What would change the conclusion?',
        paragraphs: [
          'A conclusion built from 16 logged days can change substantially when the next month has 28. A target that looks ineffective can look reasonable once unlogged weekend intake becomes visible. A seemingly stable month can also reveal a real mismatch when better weigh-in distribution removes the ambiguity created by a few isolated measurements.',
          'The conclusion should also change when the goal changes. A maintenance month should not be judged with the same expected trend as a loss phase, and an old cut target should not remain the reference after the user deliberately moves to maintenance.',
        ],
      },
      {
        heading: 'Common mistakes in a monthly review',
        paragraphs: [
          'One mistake is turning the entire month into a single adherence score without showing coverage. Another is using today’s targets for all historical days. A third is reacting to the last week more strongly than the rest of the month because it is easiest to remember.',
          'It is also easy to leave the review with too many changes. If the evidence points to one recurring problem, such as incomplete weekend logging or calorie crowding at dinner, fix that first. Multiple simultaneous changes reduce the value of the next review because the cause of any improvement becomes harder to identify.',
        ],
      },
      {
        heading: 'When not to act',
        paragraphs: [
          'Do not change the plan simply because 30 calendar days have passed. If the month contains illness, travel, sparse data, a recent target change, or another major disruption, the most responsible conclusion may be that the window is not comparable enough to support a confident adjustment.',
          'And do not turn an app review into medical interpretation. Significant symptoms, pregnancy, eating-disorder concerns, medication effects, or other clinical circumstances require individualized professional input rather than increasingly specific self-directed calorie changes.',
        ],
      },
      {
        heading: 'How fitmacros approaches a 30-day review',
        paragraphs: [
          'fitmacros is designed to preserve the layers that make a range interpretable: historical target context, logging coverage, actual-versus-target execution, recurring behavior patterns, weight-trend maturity, and guarded physiology evidence. The review should tell you which layer is strong and which remains uncertain.',
          'The product therefore treats “hold,” “improve evidence,” “fix execution,” and “review the target” as different valid outcomes. A useful monthly review narrows the next decision; it does not force the same recommendation every time.',
        ],
      },
    ],
    conclusion: [
      'Use a 30-day review to understand the month before trying to optimize it. Verify coverage, reconstruct the historical plan, separate execution from target quality, read the trend in context, and change only the part of the system that the evidence actually points to.',
    ],
  },
];
