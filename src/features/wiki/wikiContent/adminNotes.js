export const adminNotesArticle = {
  id: 'admin-notes',
  title: 'Admin notes',
  category: 'Admin Notes',
  summary: 'Operational notes for admin-only product checks and documentation hygiene.',
  keywords: ['admin', 'operations', 'deployment', 'validation', 'documentation'],
  sections: [
    {
      id: 'admin-access-model',
      title: 'Admin access model',
      body: [
        {
          type: 'paragraph',
          text: 'Admin-only screens should rely on server-issued custom claims through the existing auth store selectors. Do not add localStorage roles, hardcoded user IDs, Firestore role documents, or environment flags for wiki access.',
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
            'Frontend source changes require a Vercel redeploy after the repo is synced through the normal workflow.',
            'Firebase Functions deploy is not needed for this static wiki foundation.',
            'Firestore rules/index deploy is not needed because this implementation does not add Firestore access.',
          ],
        },
      ],
    },
  ],
};
