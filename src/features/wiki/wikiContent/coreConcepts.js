export const coreConceptsArticle = {
  id: 'core-concepts',
  title: 'Core Concepts',
  category: 'Core Concepts',
  summary: 'Why fitmacros exists, the nutrition science assumptions it uses, and the deterministic product flow that connects onboarding, targets, logging, and guidance.',
  keywords: ['calories', 'protein', 'carbs', 'fat', 'goal', 'bmr', 'tdee', 'adherence', 'consistency', 'flow chart', 'science', 'deterministic'],
  sections: [
    {
      id: 'why-fitmacros-exists',
      title: 'Why fitmacros Exists',
      body: [
        {
          type: 'paragraph',
          text: 'fitmacros exists to turn a user profile, nutrition targets, food logs, and weight trend data into one consistent interpretation. The product is not meant to be a generic calorie notebook. Its purpose is to help a user understand what they are eating, whether that behavior matches their stated goal, and which small corrections are most likely to improve the outcome.',
        },
        {
          type: 'paragraph',
          text: 'That is why the same concepts appear repeatedly across the app: calories, protein, carbs, fat, daily targets, goal direction, logging coverage, consistency, adherence, progress, and confidence. If these ideas are named or calculated differently per screen, fitmacros stops behaving like one product and starts behaving like disconnected dashboards.',
        },
        {
          type: 'note',
          title: 'Core Product Rule',
          text: 'The Wiki should explain the product truth behind the UI. A screen can simplify language for users, but the underlying rule should still be documented here with the file or layer that owns it.',
        },
      ],
    },
    {
      id: 'macro-tracking-science',
      title: 'Macro Tracking Science',
      body: [
        {
          type: 'paragraph',
          text: 'The science model is intentionally practical. fitmacros starts from energy balance, then protects protein and fat before assigning remaining calories to carbs. This keeps the recommendation usable for real eating behavior instead of producing a mathematically clean but nutritionally weak target.',
        },
        {
          type: 'table',
          columns: ['Science concept', 'How fitmacros uses it', 'Product implication'],
          rows: [
            ['Energy balance', 'Body-weight change is modeled from the relationship between intake, estimated expenditure, and time.', 'Calories are the main goal-direction control for cut, maintain, and gain.'],
            ['BMR', 'Basal energy need is estimated from normalized age, height, weight, and sex using Mifflin-St Jeor.', 'The app does not ask users to invent a BMR value during normal onboarding.'],
            ['TDEE', 'BMR is multiplied by normalized activity level to estimate daily burn.', 'Goal calories start from TDEE before cut/gain adjustments are applied.'],
            ['Protein priority', 'Protein is anchored before carbs because it is central to muscle retention, satiety, and goal execution.', 'Protein receives goal-specific grams-per-kg factors before carb calories are calculated.'],
            ['Fat floor', 'Fat is protected by absolute and calorie-share floors.', 'The engine avoids unrealistic low-fat outputs even when calories are low.'],
            ['Carb remainder', 'Carbs receive the remaining energy after protein and fat are reserved.', 'Carb values are flexible and can be adjusted by redistribution rules.'],
          ],
        },
      ],
    },
    {
      id: 'product-logic-flow',
      title: 'Product Logic Flow',
      body: [
        {
          type: 'paragraph',
          text: 'The app should be understood as a deterministic pipeline first, then as UI. Screens collect and show data, but the product meaning comes from the sequence below: profile inputs produce targets, logs are measured against targets, behavior is interpreted, and guidance is generated from that interpretation.',
        },
        {
          type: 'flow',
          title: 'fitmacros core flow chart',
          steps: [
            {
              label: '01',
              title: 'Profile',
              text: 'Name, sex, date of birth or age, height, current weight, target weight, goal, and activity level are normalized into stable engine inputs.',
            },
            {
              label: '02',
              title: 'Physiology',
              text: 'The engine computes BMR and TDEE from normalized profile values and activity multiplier rules.',
            },
            {
              label: '03',
              title: 'Targets',
              text: 'Goal-adjusted calories and macros are generated, then compared with the active target if the user has manual overrides.',
            },
            {
              label: '04',
              title: 'Logs',
              text: 'Food entries, meal templates, and day summaries provide calories, protein, carbs, and fat for each day.',
            },
            {
              label: '05',
              title: 'Behavior',
              text: 'Logged days are checked for coverage, calorie consistency, calorie adherence, macro adherence, and readable patterns.',
            },
            {
              label: '06',
              title: 'Guidance',
              text: 'Today, Insights, and planning surfaces present recommendations based on shared engine output rather than screen-only guesses.',
            },
          ],
        },
      ],
    },
    {
      id: 'nutrition-units',
      title: 'Nutrition Units',
      body: [
        {
          type: 'paragraph',
          text: 'fitmacros consistently works with calories and three macronutrients: protein, carbs, and fat. These values appear in food entries, meal templates, daily summaries, history charts, target records, and engine outputs. The same vocabulary should be used across UI, docs, and analytics so a future developer does not create a second naming system.',
        },
        {
          type: 'table',
          columns: ['Term', 'Meaning in the product', 'Why it matters'],
          rows: [
            ['Calories / kcal', 'The daily energy target and intake total.', 'Used for goal alignment, adherence, projection, and premium planning.'],
            ['Protein grams', 'The protein target and logged protein total.', 'High-priority macro in recommendation and adherence logic.'],
            ['Carbs grams', 'The carbohydrate target and logged carbohydrate total.', 'Usually receives remaining calories after protein and fat rules.'],
            ['Fat grams', 'The fat target and logged fat total.', 'Protected by floor rules so macro recommendations do not become unrealistic.'],
          ],
        },
      ],
    },
    {
      id: 'goal-model',
      title: 'Goal Model',
      body: [
        {
          type: 'paragraph',
          text: 'The canonical goal values are cut, maintain, and gain. Profile/onboarding helpers infer the expected goal from current weight versus target weight using a 0.5 kg threshold. This protects the user from selecting a goal that contradicts the weight direction.',
        },
        {
          type: 'formula',
          label: 'Goal inference threshold',
          formula: 'targetWeightKg < currentWeightKg - 0.5 → cut\ntargetWeightKg > currentWeightKg + 0.5 → gain\notherwise → maintain',
          explanation: 'This logic is represented in profile/onboarding helpers. The threshold avoids forcing a goal change for tiny weight differences that are effectively maintenance.',
        },
      ],
    },
    {
      id: 'target-sources',
      title: 'Target Sources',
      body: [
        {
          type: 'paragraph',
          text: 'The engine distinguishes between recommended targets and active targets. Recommended targets are produced from profile physiology and engine rules. Active targets are the targets the app actually measures the user against. If a user manually overrides targets, the UI should not pretend the recommended target is the one being followed.',
        },
        {
          type: 'list',
          items: [
            'Recommended target: generated by the engine from profile data and goal rules.',
            'Active target: the currently applied target used for daily behavior and adherence calculations.',
            'Alignment: comparison between active and recommended target values, used to explain whether the active setup is close to the engine recommendation.',
          ],
        },
      ],
    },
    {
      id: 'deterministic-scenario-statements',
      title: 'Deterministic Scenario Statements',
      body: [
        {
          type: 'paragraph',
          text: 'A deterministic statement is a rule that should produce the same product interpretation whenever the same verified inputs are present. These statements are useful because they prevent future UI copy from drifting away from engine behavior.',
        },
        {
          type: 'table',
          columns: ['Scenario', 'Deterministic statement', 'Where it should be owned'],
          rows: [
            ['Target weight is meaningfully below current weight', 'The goal direction is cut unless the user explicitly changes the target model later.', 'Profile/onboarding helpers and target normalization.'],
            ['Manual target exists', 'Screens should measure the user against the active/manual target, not silently against the recommended target.', 'Target selectors and engine target state.'],
            ['Few logged days exist in range', 'Guidance confidence should be cautious because behavior data is sparse.', 'Behavior engine and adaptive confidence.'],
            ['Calories are near target but protein is low', 'The app should not say the day is fully solved just because calories are close.', 'Behavior and recommendation outputs.'],
            ['A wide table appears in Wiki content', 'The table must scroll inside the shared documentation table wrapper without breaking the route.', 'DocumentationTable component/styles.'],
          ],
        },
      ],
    },
    {
      id: 'behavior-language',
      title: 'Behavior Language',
      body: [
        {
          type: 'paragraph',
          text: 'Behavior metrics are not just UI labels. They are engine outputs built from logged days, daily targets, and intake totals. History and Insights depend on these shared outputs so the app does not give contradictory interpretations across screens.',
        },
        {
          type: 'table',
          columns: ['Concept', 'Plain meaning', 'Implementation owner'],
          rows: [
            ['Logging coverage', 'How much usable logged-day data exists in the selected range.', 'src/core/engine/behavior/behavior.js'],
            ['Calorie consistency', 'How stable or predictable calorie execution is across logged days.', 'src/core/engine/behavior/behavior.js'],
            ['Calorie adherence', 'How close logged calorie intake is to the relevant daily target.', 'src/core/engine/behavior/behavior.js'],
            ['Macro adherence', 'How well macro execution, especially protein, aligns with targets.', 'src/core/engine/behavior/behavior.js'],
          ],
        },
      ],
    },
  ],
};
