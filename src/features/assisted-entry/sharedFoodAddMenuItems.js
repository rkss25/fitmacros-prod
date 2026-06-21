import { appIcons } from '../../components/ui/appIcons';

export function buildSharedFoodAddMenuItems({
  onManual,
  onBarcode,
  onScan,
  scanPremiumLocked = false,
} = {}) {
  return [
    {
      key: 'manual',
      label: 'Manual',
      icon: appIcons.quickLog.manual,
      onSelect: onManual,
    },
    {
      key: 'barcode',
      label: 'Barcode',
      icon: appIcons.quickLog.barcode,
      onSelect: onBarcode,
    },
    {
      key: 'scan',
      label: 'Scan',
      icon: appIcons.quickLog.scan,
      premiumLocked: scanPremiumLocked,
      onSelect: onScan,
    },
  ];
}
