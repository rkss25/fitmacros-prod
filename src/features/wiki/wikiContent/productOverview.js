export const productOverviewArticle = {
  id: 'product-overview',
  title: 'Product overview',
  category: 'Product Overview',
  summary: 'What fitmacros is, how the app is organized, and where product documentation should grow.',
  keywords: ['fitmacros', 'overview', 'product', 'premium', 'journey'],
  sections: [
    {
      id: 'what-fitmacros-is',
      title: 'What fitmacros is',
      body: [
        {
          type: 'paragraph',
          text: 'fitmacros is a nutrition tracking app focused on daily calorie and macro logging, reusable meals, history, insights, premium planning tools, and a future native iOS/Android shell.',
        },
        {
          type: 'list',
          items: [
            'The authenticated app starts from Today and keeps common tracking actions close to the user.',
            'The public site explains product value, pricing, support, legal, and account information.',
            'Admin-only surfaces are hidden app destinations and must stay protected by server-issued custom claims.',
          ],
        },
      ],
    },
    {
      id: 'first-pass-scope',
      title: 'First-pass wiki scope',
      body: [
        {
          type: 'note',
          title: 'Implementation note',
          text: 'This first wiki pass intentionally provides structure and starter content only. Detailed product, logic, and operations documentation should be filled gradually after each section is verified against the current code.',
        },
      ],
    },
  ],
};
