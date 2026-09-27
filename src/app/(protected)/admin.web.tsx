import AdminScreen from '@/features/admin/AdminScreen';

function openModernizationPreview() {
  if (typeof window === 'undefined') return;
  window.location.assign('/modernization');
}

export default function AdminWebRoute() {
  return <AdminScreen onOpenModernization={openModernizationPreview} />;
}
