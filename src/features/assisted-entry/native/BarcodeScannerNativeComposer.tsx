import ScannerSurface from '../universal/ScannerSurface';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CameraView, type BarcodeScanningResult } from 'expo-camera';

import { Button, ComposerContent, ComposerShell, Input, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { normalizeScannerBarcode } from '../scannerProcessingContract';
import { NativeScannerResultCard } from './NativeScannerResultCard';
import { lookupNativeBarcodeValue, type NativeScannerResult } from './scannerNativeProcessing';
import { useNativeCameraLifecycle } from './useNativeCameraLifecycle';

const BARCODE_TYPES = ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'code93', 'itf14', 'codabar', 'datamatrix'] as const;

type Props = {
  open: boolean;
  onClose: () => void;
  onResult: (result: NativeScannerResult) => void;
};

export function BarcodeScannerNativeComposer({ open, onClose, onResult }: Props) {
  const { permission, requestPermission, openSettings, appActive, canUseCamera } = useNativeCameraLifecycle(open);
  const [manualBarcode, setManualBarcode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [pendingResult, setPendingResult] = useState<NativeScannerResult | null>(null);
  const [torch, setTorch] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const lastScannedRef = useRef('');
  const requestIdRef = useRef(0);

  useEffect(() => {
    requestIdRef.current += 1;
    if (!open) return;
    setManualBarcode('');
    setBusy(false);
    setError('');
    setPendingResult(null);
    setTorch(false);
    setCameraError('');
    lastScannedRef.current = '';
  }, [open]);

  async function lookup(rawBarcode: string) {
    const barcode = normalizeScannerBarcode(rawBarcode);
    if (!barcode || barcode.length < 6) {
      setError('Enter a valid barcode.');
      return;
    }
    if (busy || (barcode === lastScannedRef.current && pendingResult)) return;
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    lastScannedRef.current = barcode;
    setManualBarcode(barcode);
    setBusy(true);
    setError('');
    setPendingResult(null);
    const response = await lookupNativeBarcodeValue(barcode);
    if (requestIdRef.current !== requestId) return;
    setBusy(false);
    if (!response.ok || !response.result) {
      setError(response.error || 'Product was not found. Try again or use Manual.');
      lastScannedRef.current = '';
      return;
    }
    setPendingResult(response.result as NativeScannerResult);
    void triggerNativeHaptic('success');
  }

  function handleBarcodeScanned(event: BarcodeScanningResult) {
    const barcode = normalizeScannerBarcode(event?.data);
    if (!barcode || busy || pendingResult || barcode === lastScannedRef.current) return;
    void lookup(barcode);
  }

  function useResult() {
    if (!pendingResult) return;
    onResult(pendingResult);
    onClose();
  }

  function scanAgain() {
    requestIdRef.current += 1;
    lastScannedRef.current = '';
    setPendingResult(null);
    setError('');
    setManualBarcode('');
  }

  const denied = permission && !permission.granted;

  return <ScannerSurface open={open} mode="barcode" onClose={onClose}
    preview={canUseCamera && !pendingResult ? <CameraView accessibilityLabel="Barcode camera preview" style={StyleSheet.absoluteFill} facing="back" enableTorch={torch} barcodeScannerSettings={{ barcodeTypes: [...BARCODE_TYPES] }} onBarcodeScanned={busy ? undefined : handleBarcodeScanned} onMountError={event => setCameraError(String(event?.message || 'Camera unavailable.'))} /> : null}
    status={!appActive ? 'Camera paused while fitmacros is in the background.' : denied ? 'Allow camera access, or enter the barcode manually.' : ''}
    error={error || cameraError} busy={busy} result={pendingResult} manualBarcode={manualBarcode}
    onBarcodeChange={value => { setManualBarcode(normalizeScannerBarcode(value)); setError(''); }}
    onConfirm={pendingResult ? useResult : () => { void lookup(manualBarcode); }}
    onRetake={pendingResult || error ? scanAgain : undefined}
    permissionAction={denied ? { label: permission?.canAskAgain ? 'Allow camera' : 'Open settings', onPress: () => { if (permission?.canAskAgain) void requestPermission(); else void openSettings(); } } : undefined}
    cameraActions={canUseCamera ? [{ label: torch ? 'Torch off' : 'Torch on', onPress: () => setTorch(value => !value) }] : []} />;

}

const styles = StyleSheet.create({
  cameraFrame: { width: '100%', aspectRatio: 4 / 3, overflow: 'hidden', borderRadius: 16, backgroundColor: '#000' },
  scanGuide: { position: 'absolute', left: '12%', right: '12%', top: '34%', height: '32%', borderWidth: 2, borderColor: '#ffffffaa', borderRadius: 12 },
  stack: { gap: spacingTokens.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacingTokens.sm, justifyContent: 'flex-end' },
});
