import BarcodeScannerComposer from '@/features/assisted-entry/BarcodeScannerComposer';
import MealScannerComposer from '@/features/assisted-entry/MealScannerComposer';
import { processScannerCapture } from '@/features/assisted-entry/scannerCaptureProcessors';

export default function FoodScanners({ barcodeOpen, mealOpen, onCloseBarcode, onCloseMeal, onResult }) {
  return <><BarcodeScannerComposer open={barcodeOpen} onClose={onCloseBarcode} onResult={onResult} /><MealScannerComposer open={mealOpen} onClose={onCloseMeal} onCapture={file => processScannerCapture('food_photo', file)} onResult={onResult} /></>;
}
