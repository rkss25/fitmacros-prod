export const dataModelArticle = {
  id: 'data-model',
  title: 'Data Model',
  category: 'Data Model',
  summary: 'The Firebase document paths and repository ownership currently visible in the repo.',
  keywords: ['firestore', 'profile', 'daily logs', 'templates', 'program phases', 'entitlements', 'weight logs', 'brain memory'],
  sections: [
    {
      id: 'server-owned-template-writes',
      title: 'Server-owned template writes',
      body: [
        { type: 'paragraph', text: 'Saved meal template reads remain under users/{uid}/templates and are bounded to 250 records per user. Create, update, and delete operations are owned by Firebase Functions. The server rejects creates above the 250-template capacity for every plan, while the existing lower free-plan library limit still applies. Firestore rules intentionally deny direct client template mutations so limits cannot be bypassed.' },
        { type: 'code', text: 'Client: src/lib/firebase/templateRepo.js\nServer: functions/index.js createTemplate / updateTemplate / deleteTemplate\nRules: firestore.rules users/{uid}/templates create/update/delete = false' },
      ],
    },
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
            ['users/{uid}/daily_logs/{dayId}', 'Daily summary document keyed by local day id. Backend-owned read/write path.', 'src/lib/firebase/dailyLogRepo.js → functions/index.js'],
            ['users/{uid}/daily_logs/{dayId}/entries/{entryId}', 'Detailed food entries under a day summary. Backend-owned read/write path.', 'src/lib/firebase/dailyLogRepo.js → functions/index.js'],
            ['users/{uid}/templates/{templateId}', 'Saved meal templates.', 'src/lib/firebase/templateRepo.js'],
            ['users/{uid}/auto_log_slots/{slotKey}', 'Auto-log slot records. Owner-readable, server-owned writes.', 'functions/index.js'],
            ['users/{uid}/weight_logs/{dayId}', 'Weight history records.', 'src/lib/firebase/weightLogRepo.js'],
            ['users/{uid}/program_phases/{phaseId}', 'Program phase records used by the engine/program phase context.', 'src/lib/firebase/programPhaseRepo.js'],
            ['users/{uid}/brain_memory/current', 'One bounded, versioned checkpoint of derived Brain memory. Owner-readable/writable through a fixed top-level cache envelope; fresh engine computation remains authoritative.', 'src/lib/firebase/brainMemoryRepo.js → src/stores/brainMemoryStore.js'],
            ['users/{uid}/entitlements/premium', 'Premium entitlement document.', 'src/lib/firebase/billingRepo.js'],
          ],
        },
      ],
    },

    {
      id: 'brain-memory-checkpoint',
      title: 'Brain Memory Checkpoint',
      body: [
        {
          type: 'paragraph',
          text: 'Brain v2 Phase 6C stores one derived checkpoint at users/{uid}/brain_memory/current. It is a versioned continuity cache, not raw history and not an independent coaching source. The core engine recomputes memory from loaded history first, then uses a compatible checkpoint only when the current window is too short or weak to reproduce mature context safely.',
        },
        {
          type: 'code',
          text: 'users/{uid}/brain_memory/current\n  schemaVersion / memoryVersion / durabilityVersion / guidanceVersion\n  sourceFingerprint\n  evidenceWindow / dataQuality\n  patterns[] (maximum 12)\n  lastReconciledDayKey / generatedAtMs / updatedAt',
        },
        {
          type: 'note',
          title: 'Safety and lifecycle',
          text: 'The document does not contain raw food logs, raw weigh-ins, free-text notes, or full engine output. Firestore rules allow only the owner to read/create/update the current document, require the versioned top-level checkpoint envelope, cap patterns at 12, and prohibit client deletion. Nested pattern data is treated as untrusted advisory cache content and is normalized again by the engine/repository boundary before use; unsupported types are dropped, values are bounded, fingerprints are checked, and target authority is always forced to false. Account deletion uses recursive deletion of users/{uid}, which removes this subcollection. Sign-out clears the local store.',
        },
      ],
    },
    {
      id: 'daily-log-shape',
      title: 'Daily Log Shape',
      body: [
        {
          type: 'paragraph',
          text: 'The day summary and entries are separated so the app can quickly read daily totals while still supporting detailed entry lists. Function-owned summary writes merge totals and entry counts; Function-owned entry reads order individual entries by loggedAt. This split is why deleting or adjusting entries must also preserve summary consistency.',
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
