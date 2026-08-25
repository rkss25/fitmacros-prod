import { DEFAULT_ARTICLE_METHODOLOGY_KEY } from './articleMethodology.js';
import { ARTICLE_PILLAR_KEYS } from './articlePillars.js';
import { getSourceReferences } from './sourceReferenceRegistry.js';
import { waveAArticles } from './waveAArticles.js';
import { waveBArticles } from './waveBArticles.js';

export const articleRegistry = [
  {
    slug: 'how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong',
    pillarKey: ARTICLE_PILLAR_KEYS.TARGETS_METABOLISM,
    category: 'Nutrition fundamentals',
    title: 'How to calculate your TDEE and why most calculators get it wrong',
    readTime: '6 min read',
    excerpt: 'TDEE is useful as a starting estimate, not a promise. The better question is how to combine a formula, an activity assumption, and real tracking evidence without reacting too quickly.',
    publishedAt: '2026-08-05',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['mifflin1990', 'frankenfield2005', 'hall2012', 'hallGuo2017']),
    relatedSlugs: [
      'when-to-adjust-your-targets-and-when-to-stay-the-course',
      'what-observed-tdee-means-and-when-you-should-not-trust-it-yet',
      'manual-macro-targets-vs-calculator-recommendations-when-each-makes-sense',
    ],
    introduction: [
      'A useful TDEE estimate answers one practical question: what daily energy intake is a reasonable place to start? It does not measure your personal metabolism, guarantee maintenance at an exact calorie number, or remove the need to observe what happens after you begin following the plan.',
      'fitmacros treats calculated TDEE as the first layer of evidence. The formula gives structure on day one; later intake, weight-trend, target-history, and logging-quality data determine how much confidence should be placed in that starting estimate.',
    ],
    sections: [
      {
        heading: 'What TDEE is — and what it is not',
        paragraphs: [
          'Total daily energy expenditure is the energy your body uses across a full day. It includes resting energy needs plus movement, training, the energy cost of processing food, and other day-to-day activity. In a consumer tracking app, TDEE is normally estimated rather than directly measured.',
          'That distinction matters. A calculated TDEE is a model built from limited inputs. It cannot see whether you walk 4,000 or 14,000 steps, whether your job is mostly seated or highly physical, how training volume changes across the week, or whether a selected activity category accurately represents your normal routine. Treating the output as an exact maintenance number gives the calculator more authority than the inputs justify.',
        ],
      },
      {
        heading: 'Worked example: from Mifflin-St Jeor to a starting TDEE',
        paragraphs: [
          'The Mifflin-St Jeor equation estimates resting energy expenditure from body weight, height, age, and sex. A common sex-specific form is 10 × weight in kilograms + 6.25 × height in centimeters − 5 × age, then +5 for male or −161 for female. fitmacros uses this equation as its resting-energy starting point.',
          'Example: consider a 35-year-old male who weighs 80 kg and is 178 cm tall. The estimate is 10 × 80 + 6.25 × 178 − 5 × 35 + 5 = about 1,743 kcal/day at rest. If the selected fitmacros activity level is moderate, the current product multiplier is 1.55, producing a starting TDEE of about 2,701 kcal/day after rounding.',
          'The arithmetic is transparent; the uncertainty is in what comes next. The 1.55 factor does not prove this person actually burns 2,701 kcal every day. It is a planning assumption that converts resting energy into a first daily estimate. A different routine, job, step count, or training pattern could make real expenditure meaningfully different even when the BMR calculation is reasonable.',
        ],
      },
      {
        heading: 'Activity multipliers are useful categories, not measurements',
        paragraphs: [
          'fitmacros currently maps its activity choices to 1.20 for sedentary, 1.375 for light, 1.55 for moderate, 1.725 for active, and 1.90 for very active. These categories make onboarding understandable, but they compress a continuous, messy behavior pattern into five labels.',
          'Two people can both choose “moderate” and still live very different weeks. One may lift four times but sit for most of the day; another may train less but work on their feet. The correct response to this uncertainty is not to search for a supposedly perfect multiplier. It is to choose the most defensible starting category and remain willing to revise the interpretation when better evidence appears.',
        ],
      },
      {
        heading: 'Formula TDEE and observed TDEE answer different questions',
        paragraphs: [
          'Formula TDEE asks, “What is a reasonable starting estimate from profile data?” An observed TDEE estimate asks, “Given reasonably complete intake data and a mature weight trend, what level of expenditure appears consistent with what actually happened?” The second can become more personal, but it is also more vulnerable to bad data.',
          'If several meals are missing, the logged intake is not total intake. If weights are sparse or clustered around unusual days, the trend can be misleading. If the calorie target changed halfway through the window, the analysis needs historical context. fitmacros therefore treats observed TDEE as guarded evidence rather than an automatic replacement for the formula estimate.',
        ],
      },
      {
        heading: 'Worked evidence window: what two to three weeks can tell you',
        paragraphs: [
          'Suppose the example user starts around 2,700 kcal/day. Over the next 18 days, most food is logged, weigh-ins are spread through the period, and average intake is close to 2,680 kcal/day. If the weight trend is broadly stable, that is evidence that the starting estimate is in the right neighborhood. It is not proof that exactly 2,680 kcal is maintenance forever, and two to three weeks is a practical fitmacros evidence window rather than a universal physiological rule.',
          'Now change one detail: only 10 of the 18 days have credible food logs. The same stable scale trend no longer supports the same conclusion because the intake side of the equation is incomplete. The appropriate interpretation is “not enough reliable execution data yet,” not “the calculator was correct.” In fitmacros terms, evidence quality changes confidence before it changes the conclusion.',
        ],
      },
      {
        heading: 'Decision framework: hold, review, or adjust',
        paragraphs: [
          'A TDEE estimate becomes useful when it supports a decision rather than becoming a number to defend. A simple framework is to ask four questions in order.',
        ],
        bullets: [
          'Is the active calorie target clearly derived from the intended goal, or has it been manually changed for a reason?',
          'Is food logging complete enough that average intake is a credible representation of what was eaten?',
          'Are weigh-ins distributed across a meaningful window rather than concentrated in a few noisy days?',
          'Has the weight trend moved in a direction that is inconsistent with the plan for long enough to justify review?',
        ],
      },
      {
        heading: 'Common mistakes that make a good estimate look bad',
        paragraphs: [
          'The first mistake is confusing a target with actual intake. A person can have a sensible 2,300-calorie target and still average 2,550 kcal. Lowering the target does not solve that execution gap. The second is comparing today’s body weight with yesterday’s and attributing the difference to calorie balance. Short-term scale movement includes water, glycogen, gut contents, and other factors that do not map cleanly to body-fat change.',
          'Another mistake is changing several variables at once: lower calories, add cardio, change meal timing, and increase steps in the same week. Even if the outcome changes, you have made the evidence harder to interpret. The cleaner approach is to make the smallest defensible change and then hold the surrounding routine as steady as practical.',
        ],
      },
      {
        heading: 'When not to adjust the estimate',
        paragraphs: [
          'Do not adjust simply because a few scale readings were higher than expected. Do not adjust when logging has been incomplete enough that actual intake is uncertain. Do not adjust immediately after a large routine change, travel period, illness, or target change when the new pattern has not had time to settle.',
          'And do not interpret a calculator or an app estimate as individualized medical guidance. Conditions, medications, pregnancy, eating-disorder concerns, or other circumstances that materially affect nutrition needs deserve qualified clinical support rather than increasingly aggressive self-adjustment.',
        ],
      },
      {
        heading: 'How fitmacros interprets TDEE',
        paragraphs: [
          'fitmacros starts with Mifflin-St Jeor and the selected activity multiplier because a consistent starting model is better than inventing a number. After tracking begins, the product keeps the recommended estimate separate from the active user-owned plan, preserves historical target context where available, and checks logging reliability and trend maturity before stronger guidance is surfaced.',
          'The design goal is not to make the calculator appear smarter than it is. It is to make the transition from “reasonable estimate” to “better-supported personal evidence” explicit, while avoiding silent target changes when the data is still noisy or incomplete.',
        ],
      },
    ],
    conclusion: [
      'A TDEE calculator is most useful when it gives you a calm starting point and then gets out of the way. Use the estimate to begin, collect enough reliable execution and trend data to evaluate it, and change the plan only when the evidence is stronger than the noise.',
    ],
  },
  {
    slug: 'how-much-protein-do-you-actually-need-per-day',
    pillarKey: ARTICLE_PILLAR_KEYS.MEALS_MACROS,
    category: 'Protein targets',
    title: 'How much protein do you actually need per day',
    readTime: '6 min read',
    excerpt: 'Protein targets should be evidence-aware and practical. For resistance-trained adults, a useful range is more helpful than pretending one exact gram target applies to everyone.',
    publishedAt: '2026-08-05',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['morton2018', 'helms2014Protein', 'kerksick2017']),
    relatedSlugs: [
      'cutting-vs-bulking-vs-maintenance-how-to-choose-and-how-long-to-stay',
      'meal-prep-for-macro-tracking-the-approach-that-actually-saves-time',
      'manual-macro-targets-vs-calculator-recommendations-when-each-makes-sense',
    ],
    introduction: [
      'For healthy adults who resistance train, roughly 1.6 g of protein per kilogram of body weight per day is a strong evidence-based reference point, and a practical planning range around 1.6–2.2 g/kg gives room for preference, goal, body composition, and dieting context. The upper end is not automatically better; it is simply one way to create margin when protein is a priority.',
      'Protein planning becomes more useful when you separate three questions: how much total protein you want to aim for, how you will distribute that target across real meals, and whether the target still fits the rest of your calorie and macro plan.',
    ],
    sections: [
      {
        heading: 'Start with an evidence range, not a magic number',
        paragraphs: [
          'Morton and colleagues pooled resistance-training studies and found that gains in fat-free mass did not continue increasing indefinitely as protein intake rose; the meta-regression breakpoint was around 1.6 g/kg/day, with uncertainty above and below that estimate. That makes 1.6 g/kg a useful reference, not a biological switch that suddenly turns results on or off.',
          'For day-to-day planning, fitmacros treats protein as a target with context rather than a pass/fail threshold. Someone who prefers more protein for satiety, meal structure, or dieting margin may reasonably choose a higher target. Someone whose calories are lower or whose dietary pattern makes very high protein difficult may prioritize a lower but still adequate target and consistency.',
        ],
      },
      {
        heading: 'Worked examples: what grams per kilogram look like in real numbers',
        paragraphs: [
          'The easiest way to understand protein targets is to convert the range into actual grams. These examples are calculations, not individualized prescriptions.',
        ],
        bullets: [
          '60 kg body weight: 1.6 g/kg = 96 g/day; 2.0 g/kg = 120 g/day; 2.2 g/kg = 132 g/day.',
          '80 kg body weight: 1.6 g/kg = 128 g/day; 2.0 g/kg = 160 g/day; 2.2 g/kg = 176 g/day.',
          '100 kg body weight: 1.6 g/kg = 160 g/day; 2.0 g/kg = 200 g/day; 2.2 g/kg = 220 g/day.',
        ],
      },
      {
        heading: 'A deficit changes the context, not the laws of protein',
        paragraphs: [
          'During energy restriction, preserving lean mass becomes a bigger concern, especially for lean resistance-trained people pursuing substantial fat loss. Helms and colleagues reviewed this narrower population and proposed higher protein intakes expressed per kilogram of fat-free mass, not total body weight. That distinction is important: the review should not be converted into a universal 3 g/kg body-weight recommendation for everyone who is dieting.',
          'For a typical recreational tracker, the practical lesson is simpler. If calories are reduced, keep protein deliberately protected rather than allowing it to fall accidentally as portions shrink. People who are lean, training hard, or using a more demanding deficit may have stronger reasons to discuss a higher target with an appropriately qualified professional.',
        ],
      },
      {
        heading: 'Maintenance and gaining phases usually need less defensive planning',
        paragraphs: [
          'At maintenance or in a calorie surplus, energy availability is less constrained, so there is usually less reason to push protein upward simply because more calories are available. A person who already reaches a well-supported daily protein intake does not automatically gain more by converting every extra calorie into protein.',
          'This is where macro tradeoffs matter. Once protein is reasonably covered, carbohydrate and fat still have jobs in the diet and in the user’s food preferences. A protein target that crowds out everything else can make a plan harder to sustain without providing a clear practical benefit.',
        ],
      },
      {
        heading: 'Worked meal distribution: make the daily target easier to hit',
        paragraphs: [
          'Suppose an 80 kg user chooses 150 g/day. Instead of trying to “catch up” at dinner, they could plan four eating opportunities of roughly 35–40 g each: for example, 35 g at breakfast, 40 g at lunch, 35 g in a snack or smaller meal, and 40 g at dinner. The exact meal pattern is flexible; the purpose is to remove the late-day surprise of discovering that most of the target is still missing.',
          'The ISSN nutrient-timing position stand emphasizes that total daily intake is the priority while also discussing practical distribution across the day for exercising adults. That fits a tracker well: use meal distribution as a workflow tool, not as a reason to panic when one meal is smaller than another.',
        ],
      },
      {
        heading: 'Decision framework: choose a target you can actually execute',
        paragraphs: [
          'A useful protein target should pass four checks.',
        ],
        bullets: [
          'Evidence: is the target inside a defensible range for your goal and training context?',
          'Calories: can you hit it without making the rest of the calorie plan unnecessarily restrictive?',
          'Meals: can your normal food pattern reach the target without requiring constant rescue snacks or supplements?',
          'Consistency: are you close to the target across the week, or is the number so ambitious that it produces repeated misses?',
        ],
      },
      {
        heading: 'Common protein-tracking mistakes',
        paragraphs: [
          'One mistake is confusing the weight of a food with grams of protein. A 150 g serving of a food does not mean it contains 150 g of protein; the nutrition entry determines the macro amount. Another is treating every day as a competition to exceed the target, when the purpose of a target is to create a repeatable baseline.',
          'A third mistake is ignoring the calorie cost of the foods used to reach protein. Two meals can provide similar protein while contributing very different amounts of fat, carbohydrate, and total energy. If calories are repeatedly high while protein is on target, the next question is not “How do I add more protein?” but “Which parts of the meal are crowding the remaining budget?”',
        ],
      },
      {
        heading: 'When not to chase a higher protein number',
        paragraphs: [
          'Do not raise protein merely because a larger number feels more serious. If the current target is already well supported and easy to maintain, the marginal benefit of pushing higher may be small while the food cost, digestive burden, or restriction elsewhere in the diet becomes larger.',
          'People with kidney disease or other medical conditions that affect protein needs should not use a general fitness article to set an individualized target. Pregnancy, eating-disorder concerns, and other clinically significant nutrition situations also deserve qualified support.',
        ],
      },
      {
        heading: 'How fitmacros approaches protein targets',
        paragraphs: [
          'fitmacros uses body weight and goal context to produce a recommended starting target, but the active target remains user-owned. The product can show whether a manual protein target is meaningfully different from the recommendation without silently replacing it.',
          'In day-to-day guidance, protein is also interpreted alongside the calorie budget and the other macros. Hitting protein does not automatically mean the overall plan is on track, and missing protein on one day does not justify an extreme correction the next day. The useful signal is the repeatable pattern.',
        ],
      },
    ],
    conclusion: [
      'For most resistance-trained adults, protein planning works best as a range plus a meal system: choose a defensible daily target, distribute it across foods you already like, and keep enough room in the plan for calories, carbohydrate, fat, and normal life.',
    ],
  },
  {
    slug: 'cutting-vs-bulking-vs-maintenance-how-to-choose-and-how-long-to-stay',
    pillarKey: ARTICLE_PILLAR_KEYS.PLANNING_TRENDS,
    category: 'Planning phases',
    title: 'Cutting vs bulking vs maintenance: how to choose and how long to stay',
    readTime: '7 min read',
    excerpt: 'Cut, gain, and maintenance are different planning directions, not identities. Choose the phase that matches your goal, evidence, recovery, and ability to execute it consistently.',
    publishedAt: '2026-08-05',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['aragon2017', 'garthe2011', 'helms2014Protein', 'hallGuo2017']),
    relatedSlugs: [
      'how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong',
      'when-to-adjust-your-targets-and-when-to-stay-the-course',
      'manual-macro-targets-vs-calculator-recommendations-when-each-makes-sense',
      'why-historical-targets-matter-when-reviewing-old-food-logs',
    ],
    introduction: [
      'A cut aims for a sustained energy deficit, a gaining phase aims for a controlled surplus, and maintenance aims to keep energy intake near the level that supports relative weight stability. None of those phases is automatically “better.” The useful choice is the one that matches the outcome you want and the routine you can realistically sustain.',
      'The most common planning error is choosing a phase from emotion and then judging it before enough reliable data exists. A better process is to decide the direction, set a moderate starting plan, define what evidence would make you hold or stop, and preserve the historical context of every target change.',
    ],
    sections: [
      {
        heading: 'Define the job of each phase before choosing one',
        paragraphs: [
          'Cutting is appropriate when the primary goal is to reduce body mass or body fat and the person can support a calorie deficit without turning the plan into a cycle of restriction and compensation. A gaining phase is appropriate when the priority is supporting muscle gain and training progression and the person accepts that some body-weight gain will occur. Maintenance is appropriate when stability, recovery from dieting, skill-building, or simply holding a current body weight is the priority.',
          'Those definitions sound obvious, but they prevent a common mistake: using a cut to solve dissatisfaction that is not actually about body weight, or using a bulk because training has stalled when the bigger problem is sleep, programming, or inconsistency. The phase should solve the right problem.',
        ],
      },
      {
        heading: 'Decision framework: which phase fits the current situation?',
        paragraphs: [
          'Use the goal as the first filter, then use capacity and evidence as the second. The following matrix is deliberately simple.',
        ],
        bullets: [
          'Choose a cut when fat loss is the clear priority, tracking and meal structure are reasonably stable, and a moderate deficit is compatible with training, recovery, and daily life.',
          'Choose maintenance when the goal is unclear, recent data is noisy, adherence is poor, life stress is high, or a previous phase has become difficult to execute well.',
          'Choose a gaining phase when muscle gain and training progression are the priority, maintenance habits are stable, and a controlled surplus can be maintained without treating rapid scale gain as success.',
          'Hold the current phase when the plan is working and the desire to change is mainly a reaction to a short run of scale noise or one difficult week.',
        ],
      },
      {
        heading: 'Worked example: the same person, three different directions',
        paragraphs: [
          'Imagine a user whose current evidence supports an estimated maintenance intake around 2,400 kcal/day. A moderate cut might start around 2,100–2,150 kcal, maintenance around 2,400 kcal, and a controlled gain around 2,550–2,650 kcal. These numbers are examples, not universal prescriptions; the point is that the three phases can differ by a few hundred calories rather than by dramatic swings.',
          'Now imagine the same user has been eating around 2,700 kcal while logging only half their days. Moving the target from 2,100 to 1,900 kcal would not make the cut more evidence-based. The first problem is execution data. Phase selection and target quality cannot be evaluated cleanly when the actual intake pattern is unknown.',
        ],
      },
      {
        heading: 'Aggressive versus moderate changes: faster is not automatically better',
        paragraphs: [
          'Research on dieting athletes gives a useful caution about aggressive loss rates. In Garthe and colleagues’ randomized study, athletes assigned to a slower weekly loss target had better lean-mass and strength outcomes than the faster-loss group. That does not establish one ideal rate for every person, but it does show why “more deficit” should not be treated as automatically superior.',
          'The same principle applies to gaining phases in the opposite direction. A large surplus can make the scale rise faster, but scale speed alone does not tell you how much of that gain is muscle. The practical objective is enough energy to support the phase without making unnecessary rate of change the goal itself.',
        ],
      },
      {
        heading: 'How long should a phase last?',
        paragraphs: [
          'There is no single evidence-based duration that every cut, maintenance block, or gaining phase must follow. Duration depends on starting point, goal size, rate of change, training, health context, and whether the plan remains executable. A phase that is still producing the intended trend with manageable hunger, recovery, and adherence does not need to end because a calendar says eight or twelve weeks have passed.',
          'Use time as an evidence window, not a deadline. Short phases can be too noisy to judge, while very long phases can outlast the circumstances that made the original target reasonable. The better question is whether the current phase still has a clear purpose and whether the evidence still supports the current target.',
        ],
      },
      {
        heading: 'Entry and exit signals are more useful than arbitrary dates',
        paragraphs: [
          'Before starting a phase, define what would count as success, what would justify holding, and what would make you stop. For a cut, useful signals can include a mature downward weight trend, acceptable training performance, and a routine that remains sustainable. Reasons to stop or pause can include persistent inability to execute the plan, concerning symptoms, or a goal that has already been reached.',
          'For a gaining phase, the same logic applies: monitor the weight trend, training progression, waist or body-composition context if you choose to track it, and whether the surplus is actually controlled. Maintenance can be considered successful when the target supports stability and creates a reliable baseline for the next decision.',
        ],
      },
      {
        heading: 'Why maintenance is an active phase, not a failure to choose',
        paragraphs: [
          'Maintenance is useful when you need a clean baseline. It can help separate “my plan is wrong” from “my routine has been too inconsistent to know.” It is also a practical place to learn repeat meals, improve logging completeness, stabilize training, or simply stop pursuing scale change for a while.',
          'The evidence review by Aragon and colleagues emphasizes that multiple dietary approaches can work when energy balance and adherence are appropriate. That supports a broader principle: a phase is only useful if the person can actually live inside it. Maintenance is often the best choice when adding more pressure would make the data and the experience worse.',
        ],
      },
      {
        heading: 'Common phase-selection mistakes',
        paragraphs: [
          'The first mistake is switching because of one bad weigh-in. The second is treating a harder plan as a more serious plan. The third is using a new target to solve an adherence problem. The fourth is changing calories while also changing training, steps, meal timing, and supplements, then assuming the scale can tell you which change mattered.',
          'Another common mistake is judging old days against the new phase. If a target changed mid-month, the first half of the month should still be interpreted against the target that existed then. Historical target context is part of the evidence, not administrative trivia.',
        ],
      },
      {
        heading: 'When not to switch phases',
        paragraphs: [
          'Do not switch when the only evidence is a few days of scale movement. Do not start an aggressive deficit during a period when logging is already unreliable and the plan cannot be evaluated. Do not use a general body-composition phase as a substitute for medical nutrition care or as a response to symptoms that need professional evaluation.',
          'If pregnancy, an eating disorder, a medical condition, medication-related nutrition needs, or another clinically significant factor is present, individualized advice belongs with an appropriately qualified health professional rather than an app phase-selection framework.',
        ],
      },
      {
        heading: 'How fitmacros handles phase transitions',
        paragraphs: [
          'fitmacros generates a goal-aware recommended starting target, but the active plan remains separate. When you manually choose a different calorie or macro target, the product can explain the difference without silently overriding your decision.',
          'When targets change, historical snapshots allow past logs to remain tied to the plan that was active on those days. That makes phase comparisons more honest: a maintenance day is not reclassified as “over target” because a later cut lowered today’s calorie goal.',
        ],
      },
    ],
    conclusion: [
      'Choose a phase by purpose, capacity, and evidence. Start moderately, define the signals that would justify holding or changing course, and remember that maintenance is a legitimate decision whenever the data or your life is not ready for a more aggressive direction.',
    ],
  },
  {
    slug: 'why-most-macro-trackers-quit-in-week-three-and-how-to-not-be-one-of-them',
    pillarKey: ARTICLE_PILLAR_KEYS.EXECUTION_ADHERENCE,
    category: 'Adherence',
    title: 'Why most macro trackers quit in week three and how to not be one of them',
    readTime: '6 min read',
    excerpt: '“Week three” is a useful shorthand for the point when novelty fades. The real problem is not a scientific deadline; it is whether the logging workflow still feels worth repeating.',
    publishedAt: '2026-08-05',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['burke2011', 'burke2012']),
    relatedSlugs: [
      'meal-prep-for-macro-tracking-the-approach-that-actually-saves-time',
      'why-incomplete-food-logging-should-lower-confidence-not-count-as-failed-adherence',
      'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent',
    ],
    introduction: [
      'There is no good evidence that exactly “week three” is a universal behavioral cliff. The phrase is useful because many trackers recognize the experience: the first burst of motivation fades, the food database is no longer interesting, and the workflow has to survive on convenience rather than novelty.',
      'Research on dietary self-monitoring supports the value of tracking as part of behavioral weight-management programs, while also showing that adherence to self-monitoring is itself a real challenge. The practical response is not to demand perfect discipline. It is to make the repeated logging action easier and to treat missing data honestly when it occurs.',
    ],
    sections: [
      {
        heading: 'The real friction audit: where does tracking slow you down?',
        paragraphs: [
          'Before blaming motivation, list the moments that create the most resistance. Is breakfast easy but dinner chaotic? Do restaurant meals trigger an all-or-nothing response? Are you repeatedly searching for the same foods? Do you abandon the day because one meal was hard to estimate? These are workflow problems, and workflow problems can be redesigned.',
          'A friction audit should be concrete. “I need more discipline” is not actionable. “Lunch takes six searches because I rebuild the same bowl every day” is actionable. So is “I stop logging after an unplanned dinner because I feel the day is already ruined.” The more specific the failure point, the smaller the fix can be.',
        ],
      },
      {
        heading: 'Minimum viable logging day: preserve the habit before perfecting it',
        paragraphs: [
          'A minimum viable logging day is a fitmacros workflow concept, not a scientific threshold. It means deciding what the simplest honest version of tracking looks like on a difficult day. For one person that may be logging the main meals and estimating an uncertain restaurant dish. For another it may be using a saved meal and one quick custom entry instead of abandoning the day entirely.',
          'The goal is not to make incomplete logging look complete. If part of the day is unknown, the data should remain lower confidence. The benefit is behavioral: you preserve the act of returning to the log without pretending the record is more precise than it is.',
        ],
      },
      {
        heading: 'Worked example: turn a five-minute lunch log into a reusable action',
        paragraphs: [
          'Suppose lunch is usually chicken, rice, vegetables, and a sauce. Logging each component from search every weekday may be tolerable for a few days but unnecessary once the combination is stable. Save the combination as a meal or template, then adjust only the component that changes — perhaps the rice portion or sauce.',
          'The time saving is not the only benefit. Reusing a known template also reduces the chance that Tuesday’s “same lunch” is logged with a completely different database entry from Monday’s. The tracking system becomes more consistent because the repeated behavior becomes more standardized.',
        ],
      },
      {
        heading: 'Repeat meals are leverage, not a requirement to eat identically',
        paragraphs: [
          'Repeatability is about structure, not monotony. A protein anchor plus a familiar carbohydrate base can become a template even if the vegetables, seasoning, fruit, or sauce change. Breakfast can have two default versions instead of one. The goal is to make common choices fast while leaving space for normal variety.',
          'This matters because self-monitoring studies consistently report adherence as a central part of the intervention. Technology can reduce the burden of recording, but the app cannot eliminate the behavioral cost if every meal still requires building a new entry from scratch. Saved meals, recent foods, quick logging, and simple defaults are therefore not cosmetic features; they are friction-control tools.',
        ],
      },
      {
        heading: 'Recovery plan: what to do after a missed meal or missed day',
        paragraphs: [
          'The recovery rule is simple: resume at the next practical opportunity. Do not turn one gap into a week-long gap because the record is no longer “perfect.” If you can reconstruct an important meal accurately enough to be useful, log it. If you cannot, leave the uncertainty visible instead of inventing precision from memory.',
          'Avoid compensatory behavior solely to make the diary look better. Eating dramatically less the next day does not repair yesterday’s data. It creates a new behavior change that makes the week harder to interpret. The cleanest recovery is usually a return to the normal plan.',
        ],
      },
      {
        heading: 'Incomplete logs should lower confidence, not count as failed adherence',
        paragraphs: [
          'This is one of the most important fitmacros principles. If a day has incomplete food data, the system does not know whether total intake was over target, under target, or close to target. Missing information is uncertainty, not proof of failure.',
          'That distinction protects both the analysis and the user. If missing days are treated as automatic misses, adherence scores punish uncertainty. If they are silently treated as perfect days, the analysis becomes falsely optimistic. A better system separates “what was logged” from “how confidently can we judge the day?”',
        ],
      },
      {
        heading: 'Decision framework: simplify before you quit',
        paragraphs: [
          'When tracking starts to feel unsustainable, change the workflow before abandoning the goal. Ask these questions in order.',
        ],
        bullets: [
          'Which meal or context causes the most repeated logging friction?',
          'Can that meal become a saved template, quick entry, or two-option default?',
          'Are you demanding unnecessary precision from foods that can only be estimated anyway?',
          'Are missed entries being treated as a data-quality issue, or as a personal failure?',
          'Can you reduce the number of daily decisions while keeping the record honest enough to remain useful?',
        ],
      },
      {
        heading: 'Common mistakes that make tracking emotionally expensive',
        paragraphs: [
          'One mistake is using each day as a pass/fail score. Another is trying to reconstruct uncertain meals with false precision. A third is adding more tracking complexity whenever results slow down: more notes, more measurements, more rules, more food categories. Complexity can create the feeling of control while making the core habit harder to maintain.',
          'The opposite mistake is pretending data quality does not matter. “Just log something” is not useful if the entries become so approximate that calorie and macro conclusions are no longer trustworthy. Sustainable tracking is the balance between enough accuracy to support decisions and low enough friction to keep doing it.',
        ],
      },
      {
        heading: 'When not to push harder',
        paragraphs: [
          'If tracking is causing significant distress, obsessive behavior, or worsening an eating-disorder concern, the answer is not a more efficient logging workflow. Stop treating the app as the solution and seek appropriate professional support.',
          'Likewise, if life circumstances temporarily make detailed logging unrealistic, a simpler period can be more useful than forcing incomplete data into high-confidence conclusions. The system should become less judgmental as evidence gets weaker, not more aggressive.',
        ],
      },
      {
        heading: 'How fitmacros is designed to reduce tracking friction',
        paragraphs: [
          'fitmacros emphasizes repeatable logging paths: recent foods, saved meals and templates, quick entry, and other shortcuts that reduce the cost of common actions. The product also separates logging reliability from plan quality so a rough week does not automatically trigger a target change.',
          'That is the larger lesson behind the “week three” title. Long-term tracking is not won by maintaining launch-day excitement. It is won when the ordinary version of the workflow is simple enough to repeat and honest enough to trust.',
        ],
      },
    ],
    conclusion: [
      'If tracking is becoming difficult, do not immediately ask for more motivation. Find the slowest repeated action, simplify it, define how you will recover from missing data, and protect the distinction between an imperfect record and a failed plan.',
    ],
  },
  {
    slug: 'meal-prep-for-macro-tracking-the-approach-that-actually-saves-time',
    pillarKey: ARTICLE_PILLAR_KEYS.MEALS_MACROS,
    category: 'Meal prep',
    title: 'Meal prep for macro tracking: the approach that actually saves time',
    readTime: '6 min read',
    excerpt: 'The best meal prep system does two jobs at once: it makes eating easier and makes repeated logging easier. Build reusable meal modules instead of chasing a perfect seven-day menu.',
    publishedAt: '2026-08-05',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['ducrot2017', 'burke2011']),
    relatedSlugs: [
      'why-most-macro-trackers-quit-in-week-three-and-how-to-not-be-one-of-them',
      'how-much-protein-do-you-actually-need-per-day',
      'why-incomplete-food-logging-should-lower-confidence-not-count-as-failed-adherence',
    ],
    introduction: [
      'Meal prep is useful for macro tracking when it reduces repeated decisions. It is not automatically better because food was cooked on Sunday, and it does not need to mean seven identical containers. The useful system is the one that makes common meals predictable enough to assemble and log quickly while leaving room for variety.',
      'The research base on meal planning is more limited than the internet often implies. Observational work such as Ducrot and colleagues found associations between meal planning and diet quality, but it does not prove that meal prep itself causes better outcomes. For fitmacros, the strongest value is a practical one: repeatable meals can reduce logging friction and make planned macro tradeoffs easier to see.',
    ],
    sections: [
      {
        heading: 'Build meal templates from modules, not rigid menus',
        paragraphs: [
          'Start with three types of modules: a protein anchor, a carbohydrate or produce base, and an energy/flavor module that may include fats, sauces, cheese, dressings, or other additions. The point is not to classify foods as good or bad. It is to make the parts of the meal visible so you can adjust one part without redesigning everything.',
          'For example, lunch might use one of two protein anchors, one of two carbohydrate bases, and several vegetables or sauces. That creates multiple combinations from a small prep workload. The same saved meal can then be duplicated and edited instead of rebuilt from search every time.',
        ],
      },
      {
        heading: 'Worked macro example: protect the protein anchor, then adjust the modules',
        paragraphs: [
          'Imagine a hypothetical meal template with 40 g protein, 60 g carbohydrate, and 15 g fat. Using standard macro energy values, that is about 535 kcal: 160 kcal from protein, 240 from carbohydrate, and 135 from fat. The numbers are illustrative rather than nutrition facts for a specific recipe.',
          'If the day is running low on carbohydrate but calories still have room, increase the carbohydrate module while leaving the protein anchor alone. If protein is on target but calories are tight, inspect the higher-fat additions before adding more lean protein. Thinking in modules makes the tradeoff obvious because each change has a specific job.',
        ],
      },
      {
        heading: 'Two prep styles: batch meals versus component prep',
        paragraphs: [
          'Batch-meal prep means assembling complete servings in advance. It is fast at eating time and makes portions highly repeatable, but it can feel monotonous and gives less flexibility when appetite or plans change. Component prep means cooking the building blocks separately — for example, a protein, rice or potatoes, chopped vegetables, and sauces — then assembling different combinations through the week.',
          'Neither style is inherently more accurate. Batch meals reduce daily choices; component prep makes it easier to scale portions. Choose the style that removes the friction you actually have. If you hate reheated complete meals, a perfectly optimized batch system will not survive long enough to matter.',
        ],
      },
      {
        heading: 'Shopping and prep workflow: make the next meal obvious',
        paragraphs: [
          'A practical weekly workflow can be small. Choose two or three protein anchors, two carbohydrate bases, a few produce options, and two or three flavor additions. Shop for those components, prep the slowest items first, and save the combinations you are most likely to repeat.',
          'The goal is to reduce the number of decisions at 12:30 p.m. on a workday. If lunch requires choosing from twenty possibilities, weighing six ingredients, and searching a database from scratch, prep has not solved the logging problem. If the same lunch can be assembled from familiar modules and loaded from a saved template, it has.',
        ],
      },
      {
        heading: 'Bulk cooking math: divide the recipe, not your attention',
        paragraphs: [
          'Suppose a cooked batch contains 800 g of a prepared protein mixture and you intend to use four equal servings. Dividing the batch into four roughly equal portions gives about 200 g per serving. If the recipe entry in your tracker represents the whole batch, the cleanest logging method is to define the number of servings once and reuse that serving rather than recreating ingredient math every day.',
          'For mixed dishes where ingredients cook down unevenly, recipe-level tracking can be more useful than pretending every visible spoonful contains exactly the same ratio of ingredients. Precision should match what you can actually measure.',
        ],
      },
      {
        heading: 'Leftovers and flexible meals: plan for variation instead of fighting it',
        paragraphs: [
          'A sustainable prep system needs an answer for leftovers, social meals, and schedule changes. One simple strategy is to prep enough for the predictable workday meals and leave one or two meals intentionally flexible. Another is to freeze extra portions rather than forcing yourself to eat them because they exist.',
          'If a planned dinner changes, keep the day’s structure instead of trying to make the substitute identical. You can preserve the protein anchor, estimate the uncertain parts honestly, and continue. The purpose of meal prep is to reduce decision load, not to make deviation feel like failure.',
        ],
      },
      {
        heading: 'Decision framework: which meals deserve a template?',
        paragraphs: [
          'Not every meal needs to be saved. Prioritize the meals that repeat often enough to repay the setup effort.',
        ],
        bullets: [
          'Save meals you eat at least often enough that rebuilding them feels repetitive.',
          'Save meals whose portions are fairly stable or easy to edit from a known baseline.',
          'Keep variable restaurant meals as estimates instead of forcing them into a false “perfect template.”',
          'Use separate templates when two versions have meaningfully different macros rather than one vague average that fits neither.',
        ],
      },
      {
        heading: 'Common meal-prep mistakes',
        paragraphs: [
          'The biggest mistake is optimizing for variety before optimizing for repeatability. Seven different lunches may look impressive but create seven recipes, seven logs, and seven chances for prep fatigue. Another mistake is using hidden high-calorie additions inconsistently — oils, dressings, sauces, cheese, or toppings — then blaming the main meal when totals drift.',
          'A third mistake is prepping portions that match a theoretical target but not your actual appetite. If every dinner leaves you hungry, the system will generate unplanned additions. If every lunch is too large, food is wasted or portions become unpredictable. Adjust the template from real use rather than preserving the original plan for its own sake.',
        ],
      },
      {
        heading: 'When not to meal-prep harder',
        paragraphs: [
          'Do not add more recipes when the current problem is simply that you do not use the ones already prepared. Do not weigh every garnish if that level of precision is what makes you stop tracking. And do not use meal prep to remove all flexibility from a social or family food routine that matters to you.',
          'For medical nutrition needs, food allergies, gastrointestinal conditions, pregnancy, or other situations requiring individualized meal planning, a general tracking workflow is not a replacement for qualified clinical advice.',
        ],
      },
      {
        heading: 'How fitmacros connects meal prep to tracking',
        paragraphs: [
          'fitmacros treats saved meals and templates as execution tools. Their value is not that the app prefers repetitive eating; it is that common combinations can be logged with fewer steps and then adjusted when the real meal changes.',
          'That makes meal prep part of the logging-reliability system. A familiar meal is easier to record consistently, which can improve the quality of later trend interpretation without requiring the person to eat exactly the same menu every day.',
        ],
      },
    ],
    conclusion: [
      'The most useful meal prep plan is a small library of flexible modules and saved combinations. Prep the decisions you repeat, keep uncertain meals honest, and let the system save time in both the kitchen and the log.',
    ],
  },
  {
    slug: 'when-to-adjust-your-targets-and-when-to-stay-the-course',
    pillarKey: ARTICLE_PILLAR_KEYS.PLANNING_TRENDS,
    category: 'Adjustments',
    title: 'When to adjust your targets and when to stay the course',
    readTime: '7 min read',
    excerpt: 'A target should change because reliable evidence says the plan deserves review — not because one weigh-in, one difficult day, or one incomplete week created anxiety.',
    publishedAt: '2026-08-05',
    updatedAt: '2026-08-24',
    methodologyKey: DEFAULT_ARTICLE_METHODOLOGY_KEY,
    sourceReferences: getSourceReferences(['hallGuo2017', 'hall2012', 'selfWeighing2016', 'burke2011']),
    relatedSlugs: [
      'how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong',
      'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent',
      'how-to-read-a-weight-trend-without-overreacting-to-daily-scale-changes',
      'why-historical-targets-matter-when-reviewing-old-food-logs',
    ],
    introduction: [
      'The safest default in target adjustment is not “never change” and not “change as soon as progress slows.” It is: first decide whether the evidence is good enough to diagnose the problem. A calorie target can be wrong while execution is excellent, and a calorie target can be perfectly reasonable while actual intake is inconsistent or incompletely logged.',
      'fitmacros therefore separates plan quality from execution quality. The product is designed to ask whether the target, the logging coverage, the weight-trend evidence, and the historical context all support the same conclusion before a stronger adjustment recommendation is surfaced.',
    ],
    sections: [
      {
        heading: 'Start with the plan-versus-execution diagnosis',
        paragraphs: [
          'Before changing a target, compare the active plan with what was actually logged. If the target is 2,200 kcal but reliably logged intake averages closer to 2,450 kcal, the first diagnosis is an execution gap. Lowering the target to 2,000 kcal would widen the gap between the plan and behavior; it would not prove the original target was too high.',
          'The opposite case is also possible. If intake is consistently close to the active target, logging coverage is strong, weigh-ins are reasonably distributed, and the weight trend still moves in a direction that conflicts with the goal, then the target itself deserves review. The key is to earn that conclusion with evidence rather than infer it from frustration.',
        ],
      },
      {
        heading: 'Worked example: same scale result, two different decisions',
        paragraphs: [
          'Case A: a user has a 2,200-calorie cut target. Over a three-week window, the logged average is 2,430 kcal and several restaurant meals are missing. Weight is roughly flat. The correct conclusion is not that maintenance must be 2,200 kcal. The intake data does not show sustained execution of the target, and missing meals make the average itself uncertain. The next action is to improve logging and execution before lowering calories.',
          'Case B: the same 2,200-calorie target is logged consistently, the average is close to target, historical target context is intact, weigh-ins are spread across the window, and the trend remains flat after an adequate observation period. That pattern gives a stronger reason to review the target. The same “flat scale” outcome produces a different decision because the evidence quality is different.',
        ],
      },
      {
        heading: 'Logging coverage is part of the evidence, not a side note',
        paragraphs: [
          'Dietary self-monitoring research supports tracking as one component of behavioral weight-management interventions, while also showing that adherence to self-monitoring varies and can be difficult to maintain. From an analysis perspective, that means an app should not quietly treat an unlogged day as if total intake were known.',
          'If several days are incomplete, the system should become less confident about calorie conclusions. “Not enough evidence” is a valid result. It is often more useful than producing a precise recommendation from incomplete inputs.',
        ],
      },
      {
        heading: 'Weight trends are useful only when you respect their noise',
        paragraphs: [
          'Daily body weight is influenced by more than changes in fat mass. Short-term movement can reflect water, glycogen, gastrointestinal contents, sodium intake, and other normal variation. Energy-balance models also show that body-weight change is dynamic rather than a simple fixed conversion from daily calories to fat mass.',
          'For that reason, fitmacros emphasizes trends and distributed observations rather than reacting to a single day. Regular self-weighing can be useful as part of a weight-management process, but the value comes from the pattern over time. More scale readings do not make one unusual morning more meaningful.',
        ],
      },
      {
        heading: 'Historical targets matter before you judge old days',
        paragraphs: [
          'Suppose a user followed a 2,300-calorie target from August 1–15 and changed to 2,050 kcal on August 16. A 2,250-calorie day on August 10 was below the target that existed then. If today’s 2,050-calorie target is applied retrospectively, that same day would suddenly look 200 calories over target even though the plan at the time said otherwise.',
          'This is why fitmacros preserves historical target snapshots where available. A past day should be judged against the plan that governed that day. If that context is missing, the product can fall back to the current target, but confidence in the interpretation should be lower.',
        ],
      },
      {
        heading: 'Small adjustment example: change one lever and hold it',
        paragraphs: [
          'When the evidence genuinely supports a change, fitmacros favors a small, explainable adjustment rather than a dramatic reset. For example, a user with a well-executed 2,200-calorie target might test 2,050–2,100 kcal rather than immediately dropping to 1,700. A 100–200 kcal change is an example of a conservative product adjustment, not a universal clinical rule.',
          'The reason for changing one lever at a time is interpretability. If calories drop by 400, steps rise by 5,000, cardio doubles, and meal timing changes simultaneously, the next two weeks cannot tell you which change mattered. Smaller controlled changes produce cleaner evidence and are easier to reverse if the result is poor.',
        ],
      },
      {
        heading: 'Decision framework: when the evidence supports a target review',
        paragraphs: [
          'A target review becomes more defensible when the following conditions line up.',
        ],
        bullets: [
          'The active target is known and the historical target context for the review window is intact.',
          'Food logging is complete enough that average intake is credible rather than obviously understated by missing days or meals.',
          'Weigh-ins are distributed across a meaningful period and the trend is mature enough to interpret.',
          'Actual intake is reasonably close to the active target, so execution is not the obvious primary problem.',
          'The weight trend is persistently inconsistent with the intended goal, and there is no recent routine disruption that makes the window unusually noisy.',
        ],
      },
      {
        heading: 'Common mistakes before an adjustment',
        paragraphs: [
          'The first mistake is using a target change as punishment for an over-target day. The second is mistaking unlogged food for a calorie deficit. The third is changing the plan after only a few days because the scale did not respond immediately. The fourth is using today’s target to judge historical logs after a mid-window change.',
          'Another mistake is assuming that a manually chosen target is automatically wrong because it differs from a calculator recommendation. A manual target may reflect coaching, sport demands, personal preference, or a deliberate experiment. The app can show the difference, but ownership matters.',
        ],
      },
      {
        heading: 'When not to act',
        paragraphs: [
          'Delay a target change when the observation window includes travel, illness, major schedule disruption, a recent target change, unusually sparse food logs, or too few useful weigh-ins. Those conditions do not prove the current target is correct; they mean the evidence is not clean enough to justify a confident conclusion yet.',
          'Also avoid self-directed calorie reductions when symptoms, pregnancy, an eating disorder, a medical condition, medication effects, or another clinically significant concern changes the nutrition question. Those situations deserve individualized professional guidance rather than increasingly aggressive app targets.',
        ],
      },
      {
        heading: 'Manual targets remain user-owned',
        paragraphs: [
          'fitmacros distinguishes the recommended target from the active target on purpose. The engine can explain that a manual plan is materially different from the recommended starting point, but it does not silently overwrite the user’s choice. A recommendation is evidence for a decision, not the decision itself.',
          'That separation also makes review more honest. If a user deliberately tests a manual target, the product can later evaluate the execution and trend of that actual plan rather than pretending the recommended target was followed all along.',
        ],
      },
      {
        heading: 'How fitmacros decides whether to hold or review',
        paragraphs: [
          'The fitmacros approach is conservative about strong guidance. It combines target alignment, logging reliability, historical context, adherence patterns, and trend maturity. Observed TDEE can add evidence when its guardrails pass, but weak coverage or implausible estimates should send the system back toward the formula baseline rather than trigger an automatic correction.',
          'The product is intentionally designed to tolerate “hold” as a useful answer. Not every fluctuation should become a recommendation. Sometimes the best decision is to keep the current plan, improve the evidence, and review again when the data can actually distinguish target problems from execution problems.',
        ],
      },
    ],
    conclusion: [
      'Change targets when the evidence is mature enough to explain why. If logging is incomplete, the trend is noisy, or the plan was not actually executed, improve the evidence first. When a change is justified, make it small enough that the next window can teach you something.',
    ],
  },
  ...waveAArticles,
  ...waveBArticles,
];

export function getArticleBySlug(slug = '') {
  const normalizedSlug = String(slug || '').trim();
  return articleRegistry.find((article) => article.slug === normalizedSlug) || null;
}

export function getArticlePath(slug = '') {
  const normalizedSlug = String(slug || '').trim();
  return normalizedSlug ? `/articles/${normalizedSlug}` : '/articles';
}
