import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FitmacrosThemeProvider } from '../../src/design/ThemeProvider';
import TodaySurface from '../../src/features/dashboard/universal/TodaySurface';
import { buildDashboardMealCategoryGroups } from '../../src/features/dashboard/lib/dashboardViewModel';

// Standalone design review only: no production route, auth bypass, or Firebase.
const sampleFoods = [
  { id: 'sample-1', category: 'breakfast', templateId: 'sample-meal', templateName: 'Greek yogurt & berries', description: 'Sample food for design review.', kcal: 320, proteinG: 24, carbsG: 42, fatG: 8, servings: 1 },
  { id: 'sample-2', category: 'lunch', templateName: 'Chicken & avocado bowl', description: 'Sample food for design review.', kcal: 610, proteinG: 48, carbsG: 56, fatG: 22, servings: 1 },
  { id: 'sample-3', category: 'snack', templateName: 'Almonds & an apple', description: 'Sample food for design review.', kcal: 260, proteinG: 6, carbsG: 32, fatG: 12, servings: 1 },
];
function Preview() {
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const [foods, setFoods] = useState(sampleFoods);
  const [favorite, setFavorite] = useState(false);
  const [message, setMessage] = useState('');
  const totals = foods.reduce((sum, food) => ({ kcal: sum.kcal + food.kcal, proteinG: sum.proteinG + food.proteinG, carbsG: sum.carbsG + food.carbsG, fatG: sum.fatG + food.fatG }), { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 });
  return <>
    <header className="preview-toolbar"><strong>fitmacros · Today design review</strong><span>Sample data · no account connection</span><button onClick={() => setMode(mode === 'light' ? 'dark' : 'light')}>Switch to {mode === 'light' ? 'dark' : 'light'}</button><button onClick={() => { setFoods(sampleFoods); setMessage(''); }}>Reset sample</button></header>
    <main><FitmacrosThemeProvider mode={mode}><TodaySurface
      dateLabel="Thursday, September 24" totals={totals} target={{ kcal: 2100, proteinG: 140, carbsG: 240, fatG: 65 }} remainingCalories={2100 - totals.kcal}
      groups={buildDashboardMealCategoryGroups(foods)}
      guidance={[{ title: 'Make room for a balanced dinner.', description: 'This is illustrative guidance for the design preview. Your account uses the existing fitmacros engine.' }]}
      templatesById={{ 'sample-meal': { id: 'sample-meal', favorite } }}
      message={message} onAddFood={() => setMessage('Preview only. In the app, this opens Quick Log.')}
      onFavorite={() => { setFavorite(!favorite); setMessage(favorite ? 'Sample favorite removed.' : 'Sample favorite added.'); }}
      onDelete={(entry) => { setFoods(foods.filter((food) => food.id !== entry.id)); setMessage('Sample food removed. Reset sample restores it.'); }}
    /></FitmacrosThemeProvider></main>
  </>;
}
createRoot(document.getElementById('root')!).render(<Preview />);
