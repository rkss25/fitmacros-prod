#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const checks = [];

function read(relativePath) {
  return readFileSync(resolve(root, relativePath), 'utf8');
}

function assert(condition, message) {
  checks.push({ ok: Boolean(condition), message });
}

function includes(file, fragment, message = `${file} contains ${fragment}`) {
  assert(read(file).includes(fragment), message);
}

function notIncludes(file, fragment, message = `${file} does not contain ${fragment}`) {
  assert(!read(file).includes(fragment), message);
}

function countMatches(file, pattern) {
  return Array.from(read(file).matchAll(pattern)).length;
}

assert(existsSync(resolve(root, 'src/components/ui/overlays/DialogOverlay.jsx')), 'DialogOverlay shared primitive exists');
assert(existsSync(resolve(root, 'src/components/ui/overlays/SheetOverlay.jsx')), 'SheetOverlay shared primitive exists');
assert(existsSync(resolve(root, 'src/lib/hooks/useOverlayScrollLock.js')), 'shared overlay scroll lock hook exists');
assert(existsSync(resolve(root, 'docs/updates/mobile/pwa-installability-and-offline-shell.md')), 'current PWA implementation doc exists');
assert(existsSync(resolve(root, 'src/components/ui/cameraHardwareControls.js')), 'shared camera hardware controls helper exists');

includes('src/components/ui/overlays/DialogOverlay.jsx', 'useOverlayScrollLock(Boolean(open && lockBodyScroll))', 'DialogOverlay uses shared scroll lock hook');
assert(/useOverlayScrollLock\((open|composerPresent)\)/.test(read('src/components/ui/BottomComposer.jsx')), 'BottomComposer uses shared scroll lock hook');
includes('src/lib/hooks/useOverlayScrollLock.js', 'activeOverlayScrollLocks', 'shared scroll lock is reference counted for nested overlays');
includes('src/lib/hooks/useOverlayScrollLock.js', "body.style.touchAction = 'none'", 'shared scroll lock prevents touch-scroll leakage');
includes('src/lib/hooks/useOverlayScrollLock.js', "documentElement.style.overscrollBehavior = 'none'", 'shared scroll lock clamps root overscroll');
includes('src/components/ui/BottomComposer.module.css', 'var(--bottom-composer-stable-viewport-height', 'BottomComposer keeps stable viewport height contract');
includes('src/components/ui/BottomComposer.module.css', 'var(--bottom-composer-sheet-safe-bottom', 'BottomComposer keeps safe-area bottom contract');
includes('src/components/ui/BottomComposer.jsx', 'data-bottom-composer-open', 'BottomComposer keeps shared open-state root attribute');
includes('src/components/ui/BottomComposer.jsx', 'visualViewport', 'BottomComposer observes visual viewport for keyboard/focus corrections');
includes('src/components/ui/BottomComposer.jsx', 'FOCUSABLE_COMPOSER_FIELD_SELECTOR', 'BottomComposer keeps focused-field visibility guard');
includes('src/components/ui/overlays/DialogOverlay.jsx', 'useFocusTrap', 'DialogOverlay keeps optional shared focus trap support');
includes('src/components/ui/overlays/DialogOverlay.jsx', 'closeOnEscape', 'DialogOverlay keeps escape close option');
includes('src/components/ui/overlays/DialogOverlay.jsx', 'closeOnBackdrop', 'DialogOverlay keeps backdrop close option');
includes('src/components/ui/BottomComposer.module.css', '.sheetWithFooter .bodyFlush', 'BottomComposer keeps flush-body footer override selector');
includes('src/components/ui/BottomComposer.module.css', 'padding-bottom: 0', 'BottomComposer keeps flush-body footer padding at zero');
includes('src/components/ui/CameraComposerView.jsx', 'bodyPadding="none"', 'CameraComposerView opts into shared flush-body composer padding');
includes('src/components/ui/CameraComposerView.jsx', 'surface="camera"', 'CameraComposerView uses the dedicated full-camera composer surface');
includes('src/components/ui/CameraComposerView.jsx', 'footer={null}', 'CameraComposerView disables the normal composer footer so camera actions live inside the camera view');
notIncludes('src/components/ui/CameraComposerView.jsx', '<ComposerActionBar', 'CameraComposerView keeps camera cancel/confirm inside the camera control layer instead of the shared footer');
includes('src/components/ui/InAppCameraPanel.module.css', '--camera-accent: var(--accent);', 'InAppCameraPanel camera accent follows selected app accent');
includes('src/components/ui/CameraComposerView.module.css', 'var(--camera-accent, var(--accent))', 'CameraComposerView camera controls inherit camera accent token');
includes('src/components/ui/SearchField.module.css', 'color-mix(in srgb, var(--accent) 54%', 'SearchField camera overlay focus follows selected app accent');
includes('src/components/ui/CameraComposerView.jsx', 'showFlashToggle', 'CameraComposerView keeps shared flash control API');
includes('src/components/ui/CameraComposerView.jsx', 'captureFlashKey', 'CameraComposerView keeps visual capture-flash feedback API');
includes('src/components/ui/CameraComposerView.jsx', 'onCameraPointerDown', 'CameraComposerView keeps shared pointer-down tap focus entry point');
includes('src/components/ui/CameraComposerView.jsx', 'focusApplied !== true', 'CameraComposerView shows tap-focus guide only after confirmed hardware focus');
includes('src/components/ui/CameraComposerView.module.css', '.captureControlCenter', 'CameraComposerView keeps capture button in the centered control slot');
includes('src/components/ui/CameraComposerView.module.css', '.utilityControlRow', 'CameraComposerView keeps the camera utility row above the capture button');
includes('src/components/ui/CameraComposerView.module.css', '.utilitySlotStart', 'CameraComposerView keeps flash edge-anchored outside the zoom selector');
includes('src/components/ui/CameraComposerView.module.css', '.utilitySlotCenter', 'CameraComposerView keeps zoom centered so option width changes do not shift flash/switch');
includes('src/components/ui/CameraComposerView.module.css', '.utilitySlotEnd', 'CameraComposerView keeps switch-camera edge-anchored outside the zoom selector');
includes('src/components/ui/CameraComposerView.module.css', '.zoomSelectionIndicator', 'CameraComposerView zoom uses a moving selected fill instead of per-button background jumps');
includes('src/components/ui/CameraComposerView.module.css', 'var(--motion-duration-bottom-nav-selection', 'CameraComposerView zoom selected fill uses the same motion family as Insights range filters and bottom nav');
includes('src/components/ui/CameraComposerView.module.css', '.bottomControlRow', 'CameraComposerView keeps lower-corner decision controls and centered capture inside the camera view');
includes('src/components/ui/CameraComposerView.module.css', '.cameraControlSurface', 'CameraComposerView shares the transparent surface styling between zoom, flash, and switch controls');
includes('src/components/ui/CameraComposerView.jsx', 'className={joinClassNames(zoomSurfaceClassName, styles.zoomControls)}', 'CameraComposerView applies shared transparent surface styling to zoom controls');
includes('src/components/ui/CameraComposerView.jsx', 'styles.zoomSelectionIndicator', 'CameraComposerView renders a non-blocking zoom selection indicator behind zoom buttons');
includes('src/components/ui/CameraComposerView.jsx', 'surface="always"', 'CameraComposerView camera cancel button keeps the camera-only circular surface instead of the plain global close style');
includes('src/components/ui/CameraComposerView.jsx', 'className={joinClassNames(flashSurfaceClassName, styles.utilityButton)}', 'CameraComposerView applies shared transparent surface styling to flash control');
includes('src/components/ui/CameraComposerView.jsx', 'className={joinClassNames(switchSurfaceClassName, styles.utilityButton)}', 'CameraComposerView applies shared transparent surface styling to switch control');
includes('src/components/ui/CameraComposerView.jsx', 'CONTROL_SURFACE_VISIBLE_MS = 1000', 'CameraComposerView keeps shared delayed fade timing aligned with zoom controls');
includes('src/components/ui/CameraComposerView.jsx', 'zoomControlsActive = false', 'CameraComposerView keeps zoom surface faded by default');
includes('src/features/assisted-entry/MealScannerComposer.jsx', 'const [zoomControlsActive, setZoomControlsActive] = useState(false)', 'Meal Scanner keeps zoom surface faded by default');
includes('src/components/ui/FoodIconPickerField.jsx', 'const [cameraZoomControlsActive, setCameraZoomControlsActive] = useState(false)', 'Set Meal Image keeps zoom surface faded by default');
includes('src/components/ui/EditableAvatar.jsx', 'const [cameraZoomControlsActive, setCameraZoomControlsActive] = useState(false)', 'Set Profile Image keeps zoom surface faded by default');
assert(countMatches('src/features/assisted-entry/MealScannerComposer.jsx', /setZoomControlsActive\(true\);/g) === 1, 'Meal Scanner only brightens zoom from the explicit zoom activation path');
assert(countMatches('src/components/ui/FoodIconPickerField.jsx', /setCameraZoomControlsActive\(true\);/g) === 1, 'Set Meal Image only brightens zoom from the explicit zoom activation path');
assert(countMatches('src/components/ui/EditableAvatar.jsx', /setCameraZoomControlsActive\(true\);/g) === 1, 'Set Profile Image only brightens zoom from the explicit zoom activation path');
includes('src/components/ui/CameraComposerView.jsx', 'activeControlSurfaces', 'CameraComposerView keeps one shared active-state map for flash, zoom, switch, cancel, and confirm surfaces');
includes('src/components/ui/CameraComposerView.jsx', 'activateControlSurface', 'CameraComposerView uses one shared delayed visibility function for flash, zoom, and switch');
includes('src/components/ui/CameraComposerView.jsx', "isControlSurfaceName(value)", 'CameraComposerView keeps flash, zoom, switch, cancel, and confirm on the same shared surface behavior contract');
includes('src/components/ui/CameraComposerView.jsx', 'Boolean(activeControlSurfaces?.flash)', 'CameraComposerView keeps flash transparency activation independent from zoom and switch');
includes('src/components/ui/CameraComposerView.jsx', 'Boolean(activeControlSurfaces?.zoom)', 'CameraComposerView keeps zoom transparency activation independent from flash and switch');
includes('src/components/ui/CameraComposerView.jsx', 'Boolean(activeControlSurfaces?.switch)', 'CameraComposerView keeps switch transparency activation independent from zoom and flash');
includes('src/components/ui/CameraComposerView.jsx', 'Boolean(activeControlSurfaces?.cancel)', 'CameraComposerView keeps cancel transparency activation aligned to camera controls');
includes('src/components/ui/CameraComposerView.jsx', 'Boolean(activeControlSurfaces?.confirm)', 'CameraComposerView keeps confirm transparency activation aligned to camera controls');
notIncludes('src/components/ui/CameraComposerView.jsx', 'activeUtilitySurfaces', 'CameraComposerView no longer keeps separate utility-only opacity behavior');
notIncludes('src/components/ui/CameraComposerView.jsx', 'handleScheduleUtilitySurfaceFade', 'CameraComposerView no longer has a flash/switch-specific fade path');
includes('src/components/ui/CameraComposerView.jsx', 'className={joinClassNames(flashSurfaceClassName, styles.utilityButton)}', 'CameraComposerView keeps flash in the shared utility row');
includes('src/components/ui/CameraComposerView.jsx', 'className={joinClassNames(switchSurfaceClassName, styles.utilityButton)}', 'CameraComposerView keeps switch camera in the shared utility row');
includes('src/components/ui/CameraComposerView.module.css', 'grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);', 'CameraComposerView keeps capture control geometrically centered');
includes('src/components/ui/cameraHardwareControls.js', 'runCameraCaptureFlash', 'shared camera helper keeps flash as capture-time behavior');
includes('src/components/ui/cameraHardwareControls.js', 'if (!supportsPointsOfInterest(capabilities))', 'shared camera helper requires real point-of-interest focus support before confirming tap focus');
includes('src/components/ui/CameraComposerView.jsx', 'showCameraSwitch', 'CameraComposerView keeps shared switch-camera control API');
includes('src/components/ui/CameraComposerView.jsx', 'onTapFocus', 'CameraComposerView keeps shared tap-focus API');
includes('src/components/ui/InAppCameraPanel.module.css', 'container-type: size;', 'InAppCameraPanel supports responsive container-based guide sizing');
includes('src/components/ui/InAppCameraPanel.module.css', '.tapFocusIndicator', 'InAppCameraPanel keeps temporary tap-focus indicator styles');
includes('src/components/ui/InAppCameraPanel.module.css', '--tap-focus-line-width: 1px;', 'InAppCameraPanel keeps tap-focus indicator at 1px');
includes('src/components/ui/InAppCameraPanel.module.css', '--focus-guide-safe-bottom', 'InAppCameraPanel keeps guide sizing bounded above camera controls');
includes('src/components/ui/InAppCameraPanel.module.css', '--focus-guide-top: 50%;', 'InAppCameraPanel keeps persistent camera guides aligned to the visual image center');
includes('src/components/ui/InAppCameraPanel.module.css', '--focus-guide-centered-max-height', 'InAppCameraPanel shrinks guides around the center instead of shifting them away from the image center');
includes('src/components/ui/InAppCameraPanel.module.css', 'object-position: center center;', 'InAppCameraPanel explicitly centers the object-fit camera preview and captured frame preview');
includes('src/components/ui/InAppCameraPanel.module.css', '--focus-guide-height: min(clamp(300px, 48cqh, 456px), var(--focus-guide-centered-max-height));', 'InAppCameraPanel keeps Meal Scan and Set Meal Image guide large enough, centered, and bounded above camera controls');
includes('src/components/ui/InAppCameraPanel.module.css', '--focus-guide-width: clamp(360px, 90cqw, 610px);', 'InAppCameraPanel keeps Meal Scan and Set Meal Image guide wider while remaining centered and control-safe');
includes('src/components/ui/InAppCameraPanel.module.css', 'width: min(var(--focus-guide-width), 92cqw);', 'InAppCameraPanel allows the shared meal guide to render wider than the previous too-small cap');
includes('src/components/ui/BottomComposer.jsx', 'heightRatio = 0.82', 'BottomComposer makes all shared composers slightly taller by default');
includes('src/components/ui/BottomComposer.jsx', 'minHeightRatio = 0.54', 'BottomComposer raises the shared minimum composer height for all composers by default');
notIncludes('src/components/ui/CameraComposerView.jsx', 'heightRatio={CAMERA_COMPOSER_HEIGHT_RATIO}', 'CameraComposerView no longer overrides composer height separately from the shared BottomComposer default');
includes('src/components/ui/InAppCameraPanel.jsx', 'data-camera-layer', 'InAppCameraPanel avoids marking the full camera layer as a camera control');
includes('src/components/ui/InAppCameraPanel.module.css', '.captureFlashOverlay', 'InAppCameraPanel keeps visual capture-flash overlay styles');
notIncludes('src/components/ui/InAppCameraPanel.jsx', 'focusCircle', 'InAppCameraPanel no longer uses a separate profile-only camera guide');
notIncludes('src/components/ui/InAppCameraPanel.module.css', '#34d399', 'InAppCameraPanel no longer hardcodes camera accent green');
notIncludes('src/components/ui/CameraComposerView.module.css', '#34d399', 'CameraComposerView no longer hardcodes camera accent green');
notIncludes('src/components/ui/SearchField.module.css', '#34d399', 'SearchField camera overlay no longer hardcodes camera accent green');

for (const [file, primitive] of [
  ['src/components/premium/GoPremiumModal.jsx', 'DialogOverlay'],
  ['src/components/ui/CustomRangeModal.jsx', 'DialogOverlay'],
  ['src/features/more/MoreOverlay.jsx', 'DialogOverlay'],
  ['src/features/projection/components/ProjectionDetailedReportOverlay.jsx', 'DialogOverlay'],
  ['src/components/ui/BottomComposer.jsx', 'SheetOverlay'],
]) {
  includes(file, primitive, `${file} uses shared ${primitive}`);
}

const doc = read('docs/updates/mobile/pwa-installability-and-offline-shell.md');
for (const phrase of [
  'Shared overlay/sheet behavior',
  'DialogOverlay',
  'SheetOverlay',
  'BottomComposer',
  'useOverlayScrollLock',
  'safe-area',
  'keyboard',
  'focus trap',
  'No screen-specific PWA safe-area hacks',
]) {
  assert(doc.includes(phrase), `Current PWA doc records ${phrase}`);
}

const failures = checks.filter((check) => !check.ok);

if (failures.length) {
  console.error('Overlay/sheet contract validation failed:');
  for (const failure of failures) {
    console.error(`- ${failure.message}`);
  }
  process.exit(1);
}

console.log(`Overlay/sheet contract validation passed (${checks.length} checks).`);
