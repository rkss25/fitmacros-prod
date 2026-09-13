import NativeProtectedTabs from '@/navigation/protected/NativeProtectedTabs';

export const unstable_settings = {
  initialRouteName: 'today',
};

export default function ProtectedTabsLayout() {
  return <NativeProtectedTabs />;
}
