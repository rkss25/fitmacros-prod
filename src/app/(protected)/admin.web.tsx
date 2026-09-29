import AdminScreen from '@/features/admin/AdminScreen';

function openModernizationPreview(entry = 'main') {
  if (typeof window === 'undefined') return;
  window.location.assign(`/modernization?entry=${encodeURIComponent(entry)}`);
}

export default function AdminWebRoute() {
  return <AdminScreen onOpenModernization={openModernizationPreview} />;
}
