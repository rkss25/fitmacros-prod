import AdminScreen from '@/features/admin/AdminScreen';

function openModernizationPreview(entry = 'login') {
  if (typeof window === 'undefined') return;
  window.location.assign(`/modernization?entry=${entry}`);
}

export default function AdminWebRoute() {
  return <AdminScreen onOpenModernization={openModernizationPreview} />;
}
