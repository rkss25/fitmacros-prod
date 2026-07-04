export const dataModelArticle = {
  id: 'data-model',
  title: 'Data Model',
  category: 'Data Model',
  summary: 'The Firebase document paths and repository ownership currently visible in the repo.',
  keywords: ['firestore', 'profile', 'daily logs', 'templates', 'program phases', 'entitlements', 'weight logs'],
  sections: [
    {
      id: 'repository-rule',
      title: 'Repository Rule',
      body: [
        {
          type: 'paragraph',
          text: 'Screens should not directly invent Firestore paths. Firebase access is wrapped by repository files under src/lib/firebase, with stores coordinating reads/writes and UI rendering state. This is part of keeping business/data logic out of UI components.',
        },
      ],
    },
    {
      id: 'known-user-paths',
      title: 'Known User Paths',
      body: [
        {
          type: 'table',
          columns: ['Path', 'What it stores', 'Verified owner'],
          rows: [
            ['users/{uid}', 'Main user/profile document and selected account-level state.', 'src/lib/firebase/profileRepo.js'],
            ['users/{uid}/daily_logs/{dayId}', 'Daily summary document keyed by local day id.', 'src/lib/firebase/dailyLogs/dailyLogShared.js'],
            ['users/{uid}/daily_logs/{dayId}/entries/{entryId}', 'Detailed food entries under a day summary.', 'src/lib/firebase/dailyLogs/dailyLogShared.js'],
            ['users/{uid}/templates/{templateId}', 'Saved meal templates.', 'src/lib/firebase/templateRepo.js'],
            ['users/{uid}/auto_log_slots/{slotKey}', 'Auto-log slot records.', 'src/lib/firebase/dailyLogs/dailyLogShared.js'],
            ['users/{uid}/weight_logs/{dayId}', 'Weight history records.', 'src/lib/firebase/weightLogRepo.js'],
            ['users/{uid}/program_phases/{phaseId}', 'Program phase records used by the engine/program phase context.', 'src/lib/firebase/programPhaseRepo.js'],
            ['users/{uid}/entitlements/premium', 'Premium entitlement document.', 'src/lib/firebase/billingRepo.js'],
          ],
        },
      ],
    },
    {
      id: 'daily-log-shape',
      title: 'Daily Log Shape',
      body: [
        {
          type: 'paragraph',
          text: 'The day summary and entries are separated so the app can quickly read daily totals while still supporting detailed entry lists. Summary writes merge totals and entry counts; entry reads order individual entries by loggedAt. This split is why deleting or adjusting entries must also preserve summary consistency.',
        },
        {
          type: 'code',
          text: 'users/{uid}/daily_logs/{dayId}\n  totals: { kcal, proteinG, carbsG, fatG }\n  entryCount\n  contextSnapshot\n  createdAt / updatedAt\n\nusers/{uid}/daily_logs/{dayId}/entries/{entryId}\n  food entry fields\n  loggedAt\n  createdAt / updatedAt',
        },
      ],
    },
    {
      id: 'data-safety',
      title: 'Data Safety',
      body: [
        {
          type: 'note',
          title: 'Wiki Data Rule',
          text: 'This wiki should never include real user data, production secrets, private keys, raw environment values, or screenshots that expose private account details. Document shapes, ownership, and safe examples only.',
        },
      ],
    },
  ],
};
