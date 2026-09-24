import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { Action, Copy, Field, Panel, Sheet, experienceStyles } from '@/features/protected/universal/ExperiencePrimitives';
import { useAuthenticatedPalette } from '@/features/protected/design/AuthenticatedPalette';
import { buildMealFormFromScannerResult, getScannerResultDisplayName } from '../scannerResultMapping';

type ScannerAction = { label: string; onPress: () => void; disabled?: boolean };
type Props = {
  open: boolean; mode: 'barcode' | 'meal'; onClose: () => void; preview?: ReactNode;
  busy?: boolean; status?: string; error?: string; result?: Record<string, any> | null;
  manualBarcode?: string; onBarcodeChange?: (value: string) => void;
  onConfirm: () => void; confirmDisabled?: boolean; onRetake?: () => void;
  cameraActions?: ScannerAction[]; permissionAction?: ScannerAction;
};
export default function ScannerSurface({ open, mode, onClose, preview, busy = false, status, error, result, manualBarcode = '', onBarcodeChange, onConfirm, confirmDisabled = false, onRetake, cameraActions = [], permissionAction }: Props) {
  const p = useAuthenticatedPalette();
  const form = result ? buildMealFormFromScannerResult(result, 'quick_log') : null;
  return <Sheet open={open} title={mode === 'barcode' ? 'Scan a barcode' : 'Scan your meal'} onClose={onClose} busy={busy}>
    <Copy muted>{mode === 'barcode' ? 'Point your camera at the package barcode, or enter its number below.' : 'Keep your meal in the frame. You can review and edit the estimate before logging it.'}</Copy>
    {preview ? <View style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 18, overflow: 'hidden', backgroundColor: '#10291f' }}>{preview}</View> : null}
    {status ? <Copy muted>{status}</Copy> : null}
    {permissionAction ? <Action {...permissionAction} /> : null}
    {error ? <Text accessibilityRole="alert" style={{ color: p.danger }}>{error}</Text> : null}
    {result && form ? <Panel><Copy large>{getScannerResultDisplayName(result)}</Copy><Copy>{form.kcal} kcal</Copy><Copy muted>Protein {form.proteinG}g · Carbs {form.carbsG}g · Fat {form.fatG}g</Copy>{form.description ? <Copy>{form.description}</Copy> : null}<Copy muted>Review the details on the next screen before saving.</Copy></Panel> : null}
    {mode === 'barcode' && !result ? <Field label="Barcode" numeric value={manualBarcode} onChange={onBarcodeChange || (() => {})} disabled={busy} /> : null}
    {!result && cameraActions.length ? <View style={experienceStyles.row}>{cameraActions.map(action => <Action key={action.label} {...action} disabled={busy || action.disabled} />)}</View> : null}
    <Action primary label={busy ? mode === 'barcode' ? 'Looking up…' : 'Estimating…' : result ? mode === 'barcode' ? 'Use result' : 'Use estimate' : mode === 'barcode' ? 'Look up' : 'Capture meal'} disabled={busy || confirmDisabled} onPress={onConfirm} />
    {onRetake ? <Action label={mode === 'barcode' ? 'Scan again' : 'Retake'} disabled={busy} onPress={onRetake} /> : null}
  </Sheet>;
}
