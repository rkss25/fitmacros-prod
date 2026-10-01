export const adminNotesArticle = {
  id: 'admin-notes',
  title: 'Admin Notes',
  category: 'Admin Notes',
  summary: 'Operational notes for admin access, validation, deployment boundaries, and Wiki maintenance.',
  keywords: ['admin', 'operations', 'validation', 'documentation', 'deploy'],
  sections: [
    {
      id: 'admin-access-model',
      title: 'Admin Access Model',
      body: [
        {
          type: 'paragraph',
          text: 'Admin-only screens rely on the server-issued custom-claim flow exposed through auth-store selectors. Do not introduce client-only role flags, hardcoded users, or ad hoc Firestore role documents. Hiding a row is not authorization: direct destinations retain their own guard.',
        },
      ],
    },
    {
      id: 'deployment-boundary',
      title: 'Deployment Boundary',
      body: [
        {
          type: 'table',
          columns: ['Change type', 'Evidence needed'],
          rows: [
            ['Wiki UI/content only', 'Frontend build and authorized web deployment.'],
            ['Firebase Functions source or Function environment allowlist', 'Authorized Functions deployment and post-deploy verification.'],
            ['Firestore rules/indexes', 'Authorized rules/index deployment and rules validation.'],
            ['Web/PWA runtime or assets', 'Static export plus target-environment smoke evidence.'],
            ['Native configuration or platform code', 'Fresh audit, then actual build/device evidence; native work is currently deferred.'],
          ],
        },
      ],
    },
    {
      id: 'documentation-truth',
      title: 'Documentation Truth',
      body: [
        {
          type: 'paragraph',
          text: 'The current repository is the source of truth. Modernization Preview is the active development priority; the Expo / React Native implementation is retained as a frozen baseline. Historical migration control material is retired and must not be used as current operating guidance.',
        },
      ],
    },
  ],
};
