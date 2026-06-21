export default function NativeScannerCaptureInputs({
  barcodeInputRef,
  foodPhotoInputRef,
  onCapture,
}) {
  function handleCapture(mode, event) {
    const file = event.target.files?.[0] || null;
    event.target.value = '';

    if (!file) {
      return;
    }

    onCapture?.(mode, file);
  }

  return (
    <>
      {barcodeInputRef ? (
        <input
          ref={barcodeInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          aria-hidden="true"
          tabIndex={-1}
          style={{ display: 'none' }}
          onChange={(event) => handleCapture('barcode', event)}
        />
      ) : null}
      <input
        ref={foodPhotoInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        aria-hidden="true"
        tabIndex={-1}
        style={{ display: 'none' }}
        onChange={(event) => handleCapture('food_photo', event)}
      />
    </>
  );
}
