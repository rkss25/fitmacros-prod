import AuthRouteBoundary from '@/navigation/auth/AuthRouteBoundary';
import NativeProtectedStack from '@/navigation/protected/NativeProtectedStack';
import NativeProductRuntime from '@/runtime/native/NativeProductRuntime';
import AuthenticatedTheme from '@/features/protected/design/AuthenticatedTheme';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

export default function ProtectedLayout() {
  return (
    <AuthRouteBoundary kind="protected">
      <NativeProductRuntime>
        <AuthenticatedTheme><NativeProtectedStack /></AuthenticatedTheme>
      </NativeProductRuntime>
    </AuthRouteBoundary>
  );
}
