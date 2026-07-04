export const dataModelArticle = {
  id: 'data-model',
  title: 'Data model',
  category: 'Data Model',
  summary: 'Code-verified Firebase document locations used by the current repo.',
  keywords: ['firestore', 'profile', 'daily logs', 'templates', 'program phases', 'entitlements'],
  sections: [
    {
      id: 'user-root-and-profile',
      title: 'User root and profile',
      body: [
        {
          type: 'paragraph',
          text: 'The main user record is stored at users/{uid}. Profile and onboarding-related reads/writes pass through profileRepo and onboardingRepo rather than being scattered directly across screens.',
        },
      ],
    },
    {
      id: 'tracking-collections',
      title: 'Tracking collections',
      body: [
        {
          type: 'table',
          columns: ['Path', 'What it stores', 'Verified owner'],
          rows: [
            ['users/{uid}/daily_logs/{dayId}', 'Daily summary documents keyed by dayId.', 'src/lib/firebase/dailyLogs/dailyLogShared.js'],
            ['users/{uid}/daily_logs/{dayId}/entries/{entryId}', 'Detailed food-entry documents for a given day.', 'src/lib/firebase/dailyLogs/dailyLogShared.js'],
            ['users/{uid}/templates/{templateId}', 'Saved meal templates.', 'src/lib/firebase/templateRepo.js'],
            ['users/{uid}/auto_log_slots/{slotKey}', 'Auto-log slot records.', 'src/lib/firebase/dailyLogs/dailyLogShared.js'],
            ['users/{uid}/weight_logs/{dayId}', 'Weight history records.', 'src/lib/firebase/weightLogRepo.js'],
            ['users/{uid}/program_phases/{phaseId}', 'Program phase history and active-phase support data.', 'src/lib/firebase/programPhaseRepo.js'],
            ['users/{uid}/entitlements/premium', 'Premium entitlement state.', 'src/lib/firebase/billingRepo.js'],
          ],
        },
      ],
    },
    {
      id: 'data-model-safety-rule',
      title: 'Data-model safety rule',
      body: [
        {
          type: 'note',
          title: 'Do not document secrets',
          text: 'This wiki should never include private keys, environment secrets, or any real user data. Document collection shapes and behavioral notes only from approved repo-visible sources.',
        },
      ],
    },
  ],
};
