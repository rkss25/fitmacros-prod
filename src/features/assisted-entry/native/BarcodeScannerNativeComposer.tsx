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

  return (
    <ComposerShell open={open} title="Barcode Scanner" onClose={onClose} dragToDismiss={!busy}>
      <ComposerContent>
        {canUseCamera && !pendingResult ? (
          <View style={styles.cameraFrame}>
            <CameraView
              accessibilityLabel="Barcode camera preview"
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={torch}
              barcodeScannerSettings={{ barcodeTypes: [...BARCODE_TYPES] }}
              onBarcodeScanned={busy ? undefined : handleBarcodeScanned}
              onMountError={(event) => setCameraError(String(event?.message || 'Camera unavailable.'))}
            />
            <View pointerEvents="none" style={styles.scanGuide} />
          </View>
        ) : null}

        {!appActive && open ? <Text tone="secondary">Camera paused while fitmacros is in the background.</Text> : null}
        {denied ? (
          <View style={styles.stack}>
            <Text tone="secondary">Camera permission is needed to scan automatically. You can still enter the barcode manually.</Text>
            {permission?.canAskAgain ? <Button variant="secondary" onPress={() => void requestPermission()}>Allow camera</Button> : <Button variant="secondary" onPress={() => void openSettings()}>Open settings</Button>}
          </View>
        ) : null}
        {cameraError ? <Text tone="danger" accessibilityRole="alert">{cameraError} Enter the barcode manually below.</Text> : null}
        {busy ? <Text tone="secondary">Looking up product…</Text> : null}
        {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}

        <NativeScannerResultCard result={pendingResult} />

        {!pendingResult ? (
          <>
            <Input
              label="Barcode"
              keyboardIntent="integer"
              value={manualBarcode}
              onChangeText={(value) => { setManualBarcode(normalizeScannerBarcode(value)); setError(''); }}
              helperText="Scan a package barcode or enter the digits manually."
            />
            <View style={styles.actions}>
              {canUseCamera ? <Button size="small" variant="secondary" onPress={() => setTorch((value) => !value)}>{torch ? 'Torch off' : 'Torch on'}</Button> : null}
              <Button size="small" disabled={busy} onPress={() => void lookup(manualBarcode)}>{busy ? 'Looking up…' : 'Look up'}</Button>
            </View>
          </>
        ) : (
          <View style={styles.actions}>
            <Button variant="secondary" onPress={scanAgain}>Scan again</Button>
            <Button onPress={useResult}>Use result</Button>
          </View>
        )}
      </ComposerContent>
    </ComposerShell>
  );
}

const styles = StyleSheet.create({
  cameraFrame: { width: '100%', aspectRatio: 4 / 3, overflow: 'hidden', borderRadius: 16, backgroundColor: '#000' },
  scanGuide: { position: 'absolute', left: '12%', right: '12%', top: '34%', height: '32%', borderWidth: 2, borderColor: '#ffffffaa', borderRadius: 12 },
  stack: { gap: spacingTokens.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacingTokens.sm, justifyContent: 'flex-end' },
});
