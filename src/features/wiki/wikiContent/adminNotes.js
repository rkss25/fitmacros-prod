export const adminNotesArticle = {
  id: 'admin-notes',
  title: 'Admin notes',
  category: 'Admin Notes',
  summary: 'Operational notes for access control, validation, and safe documentation maintenance.',
  keywords: ['admin', 'operations', 'validation', 'documentation', 'claims', 'deploy'],
  sections: [
    {
      id: 'admin-access-model',
      title: 'Admin access model',
      body: [
        {
          type: 'paragraph',
          text: 'Admin-only screens should rely on the existing server-issued custom-claim flow exposed through auth store selectors. Do not introduce localStorage role flags, hardcoded user IDs, or ad hoc Firestore role documents as a shortcut for admin access.',
        },
      ],
    },
    {
      id: 'recommended-validation',
      title: 'Recommended validation for wiki changes',
      body: [
        {
          type: 'list',
          items: [
            'npm run test',
            'npm run lint',
            'npm run build',
            'verify that /wiki remains hidden from non-admin users and reachable from More only for admins',
          ],
        },
      ],
    },
    {
      id: 'deployment-notes',
      title: 'Deployment notes',
      body: [
        {
          type: 'list',
          items: [
            'This wiki revision is frontend-only and requires only the normal frontend deploy path after the repo is synced.',
            'Firebase Functions, Firestore rules, Storage rules, and indexes do not need deployment unless another change in the same session explicitly touched them.',
            'If screenshots or richer media are added later, keep them code-reviewed and avoid storing sensitive internal information inside the wiki.',
          ],
        },
      ],
    },
  ],
};
