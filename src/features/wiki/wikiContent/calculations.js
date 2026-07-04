export const calculationsArticle = {
  id: 'calculations',
  title: 'Calculations',
  category: 'Calculations',
  summary: 'How fitmacros currently computes physiology, goal-adjusted calories, macro recommendations, and target alignment.',
  keywords: ['calculation', 'mifflin', 'bmr', 'tdee', 'macro split', 'protein', 'fat', 'carb floor', 'alignment'],
  sections: [
    {
      id: 'physiology-inputs',
      title: 'Physiology Inputs',
      body: [
        {
          type: 'paragraph',
          text: 'The physiology layer reads normalized profile input: sex, date of birth or age, height in centimeters, current body weight in kilograms, activity level, and goal. The current implementation delegates profile normalization to engine normalization helpers before computing BMR or TDEE.',
        },
        {
          type: 'table',
          columns: ['Input', 'Expected normalized shape', 'Used for'],
          rows: [
            ['sex', 'male or female', 'Mifflin-St Jeor BMR offset and calorie floor selection.'],
            ['heightCm', 'centimeters', 'BMR calculation.'],
            ['currentWeightKg', 'kilograms', 'BMR and macro recommendation reference weight.'],
            ['dateOfBirth / age', 'ISO date or numeric age', 'BMR calculation.'],
            ['activityLevel', 'sedentary, light, moderate, active, very_active', 'TDEE multiplier.'],
            ['goal', 'cut, maintain, gain', 'Goal calorie adjustment and macro distribution rules.'],
          ],
        },
      ],
    },
    {
      id: 'bmr-formula',
      title: 'BMR Formula',
      body: [
        {
          type: 'paragraph',
          text: 'computeEngineBmr uses Mifflin-St Jeor. The important point is that BMR is not hand-entered by the user in the current core engine path. It is derived from normalized profile data and rounded to a whole number.',
        },
        {
          type: 'formula',
          label: 'Male BMR',
          formula: 'round(10 × weightKg + 6.25 × heightCm - 5 × age + 5)',
          explanation: 'Used when normalized sex resolves to male.',
        },
        {
          type: 'formula',
          label: 'Female BMR',
          formula: 'round(10 × weightKg + 6.25 × heightCm - 5 × age - 161)',
          explanation: 'Used when normalized sex resolves to female.',
        },
      ],
    },
    {
      id: 'tdee-formula',
      title: 'TDEE Formula',
      body: [
        {
          type: 'paragraph',
          text: 'computeEngineTdee multiplies the computed BMR by an activity multiplier. The selected activity level is normalized first; if the value is not recognized, the engine falls back to the moderate multiplier.',
        },
        {
          type: 'formula',
          label: 'TDEE',
          formula: 'round(BMR × activityMultiplier)',
          explanation: 'This is the estimated daily burn value used as the starting point for goal-adjusted calorie recommendations.',
        },
        {
          type: 'table',
          columns: ['Activity level', 'Multiplier'],
          rows: [
            ['sedentary', '1.20'],
            ['light', '1.375'],
            ['moderate', '1.55'],
            ['active', '1.725'],
            ['very_active', '1.90'],
          ],
        },
      ],
    },
    {
      id: 'goal-adjusted-calories',
      title: 'Goal-Adjusted Calories',
      body: [
        {
          type: 'paragraph',
          text: 'The engine does not blindly apply a percentage and stop. It computes an adjustment from TDEE, clamps the adjustment to a sensible band, then applies floor and cap rules. This keeps recommendations from becoming too aggressive for typical profiles.',
        },
        {
          type: 'formula',
          label: 'Cut adjustment',
          formula: 'delta = clamp(abs(round(TDEE × 0.12)), 250, 500)\nadjustedCalories = TDEE - delta',
          explanation: 'The code stores the cut rate as -0.12, then uses the absolute adjustment amount before subtracting from TDEE.',
        },
        {
          type: 'formula',
          label: 'Gain adjustment',
          formula: 'delta = clamp(abs(round(TDEE × 0.08)), 150, 300)\nadjustedCalories = TDEE + delta',
          explanation: 'The gain surplus is deliberately smaller than an uncontrolled bulk recommendation.',
        },
        {
          type: 'formula',
          label: 'Maintenance adjustment',
          formula: 'adjustedCalories = TDEE',
          explanation: 'Maintenance uses the estimated daily burn as the starting target.',
        },
        {
          type: 'note',
          title: 'Floor and Cap Rules',
          text: 'After goal adjustment, the current target is protected by sex-based calorie floors of 1200 kcal for female users and 1400 kcal for male users, plus an absolute hard minimum of 800 kcal. Surplus recommendations are capped at TDEE + 1000 kcal.',
        },
      ],
    },
    {
      id: 'macro-recommendation-pipeline',
      title: 'Macro Recommendation Pipeline',
      body: [
        {
          type: 'paragraph',
          text: 'The macro recommendation pipeline is intentionally ordered. Protein is anchored first by body weight and goal. Fat is calculated next, then protected by minimum fat rules. Carbs receive the remaining calories, but carb-heavy outputs trigger a fat expansion pass before the final target is returned.',
        },
        {
          type: 'formula',
          label: 'Protein recommendation',
          formula: 'proteinG = round(currentWeightKg × proteinFactor)',
          explanation: 'Current protein factors are cut 2.2 g/kg, maintain 1.85 g/kg, and gain 2.0 g/kg.',
        },
        {
          type: 'formula',
          label: 'Initial fat recommendation',
          formula: 'initialFatG = round(currentWeightKg × fatFactor)',
          explanation: 'Current fat factors are cut 0.7 g/kg, maintain 0.75 g/kg, and gain 0.8 g/kg.',
        },
        {
          type: 'formula',
          label: 'Fat floor',
          formula: 'fatMin = max(35, ceil(targetCalories × 0.20 ÷ 9))',
          explanation: 'Fat is protected by both an absolute gram floor and a minimum calorie-share floor.',
        },
        {
          type: 'formula',
          label: 'Carbs from remainder',
          formula: 'carbsG = round((targetCalories - proteinG × 4 - fatG × 9) ÷ 4)',
          explanation: 'Carbs are initially the remainder after protein and fat calories are reserved.',
        },
        {
          type: 'note',
          title: 'Final Kcal Comes From Macros',
          text: 'The returned recommended kcal is recalculated from protein, carbs, and fat. That means macro floors and redistribution can make the final kcal reflect the macro math rather than simply echoing the original suggested calorie number.',
        },
      ],
    },
    {
      id: 'carb-and-fat-redistribution',
      title: 'Carb and Fat Redistribution',
      body: [
        {
          type: 'paragraph',
          text: 'If carbs become too dominant, the algorithm tries to move some energy into fat while staying under the preferred fat maximum. If carbs fall under the carb floor, carbs are raised and fat is recalculated from the remaining calories.',
        },
        {
          type: 'table',
          columns: ['Rule', 'Current value', 'Reason'],
          rows: [
            ['Carb preferred max', '60% of target calories', 'Avoids extremely carb-heavy macro distributions.'],
            ['Fat preferred max', '35% of target calories', 'Prevents fat expansion from taking over the plan.'],
            ['Base carb floor', '50 g', 'Avoids extremely low-carb recommendations.'],
            ['Weight-based carb floor', 'cut 0.8 g/kg, maintain 1.0 g/kg, gain 1.2 g/kg', 'Scales minimum carbs with body size and goal.'],
            ['Carb floor cap', '140 g', 'Keeps the floor from becoming too high for larger users.'],
          ],
        },
      ],
    },
    {
      id: 'deterministic-calculation-scenarios',
      title: 'Deterministic Calculation Scenarios',
      body: [
        {
          type: 'paragraph',
          text: 'The calculation layer should be explainable with concrete scenarios. The numbers below are not a replacement for tests, but they document how the current rules are expected to behave when the same inputs are supplied.',
        },
        {
          type: 'table',
          columns: ['Input scenario', 'Expected calculation behavior', 'Product statement'],
          rows: [
            ['Male user, 80 kg, 180 cm, age 30, moderate activity, cut', 'BMR uses the male Mifflin-St Jeor offset, TDEE uses the 1.55 multiplier, then cut calories subtract a clamped 12% deficit.', 'The recommendation should start from a controlled deficit, not an arbitrary low-calorie target.'],
            ['Female user, low TDEE, cut', 'After the deficit is applied, sex-based floor and absolute minimum rules protect the calorie target.', 'The app should not recommend a dangerously low target just because the formula output is low.'],
            ['Gain goal with high TDEE', 'The gain surplus uses an 8% adjustment clamped between 150 and 300 kcal, then the surplus cap still applies.', 'The app should guide toward a moderate surplus rather than an uncontrolled bulk.'],
            ['Protein and fat reserve too many calories', 'Carbs are calculated from the remaining calories after protein and fat, then floor/redistribution rules resolve unrealistic outputs.', 'Macro totals are not a naive percentage split; they follow priority and safety rules.'],
            ['Manual targets differ from recommended targets', 'Target alignment calculates component deltas and severity bands.', 'The app can explain the difference without treating the user override as invalid.'],
          ],
        },
      ],
    },
    {
      id: 'target-alignment',
      title: 'Target Alignment',
      body: [
        {
          type: 'paragraph',
          text: 'Target alignment compares the active target against the recommended target. This is not the same thing as saying a user is wrong. It tells the app how far the user-selected plan is from the engine-generated starting point, so the UI can explain whether the setup is aligned, slightly different, or materially different.',
        },
        {
          type: 'formula',
          label: 'Component delta',
          formula: 'delta = activeValue - recommendedValue\ndeltaPercent = delta ÷ recommendedValue\nscore = max(0, 100 - abs(deltaPercent) × 100)',
          explanation: 'This pattern is used per component when recommended values are available.',
        },
        {
          type: 'table',
          columns: ['Severity band', 'Threshold'],
          rows: [
            ['Slight', 'under 5%'],
            ['Moderate', '5% to under 15%'],
            ['Strong', '15% to under 25%'],
            ['Severe', '25% or more'],
          ],
        },
      ],
    },
  ],
};
