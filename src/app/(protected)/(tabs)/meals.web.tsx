import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import FoodLibraryScreen from '@/features/templates/FoodLibraryScreen';

export default function MealsWebRoute() {
  return (
    <MobileWebScreenFrame screen="meals" title="Meals" subtitle="Your saved foods and meals">
      <FoodLibraryScreen />
    </MobileWebScreenFrame>
  );
}
