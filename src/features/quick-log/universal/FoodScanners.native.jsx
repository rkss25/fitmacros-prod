import { BarcodeScannerNativeComposer } from '@/features/assisted-entry/native/BarcodeScannerNativeComposer';
import { MealScannerNativeComposer } from '@/features/assisted-entry/native/MealScannerNativeComposer';

export default function FoodScanners({ barcodeOpen, mealOpen, onCloseBarcode, onCloseMeal, onResult }) {
  return <><BarcodeScannerNativeComposer open={barcodeOpen} onClose={onCloseBarcode} onResult={onResult} /><MealScannerNativeComposer open={mealOpen} onClose={onCloseMeal} onResult={onResult} /></>;
}
