import AuthRouteBoundary from '@/navigation/auth/AuthRouteBoundary';
import NativeProtectedStack from '@/navigation/protected/NativeProtectedStack';
import NativeProductRuntime from '@/runtime/native/NativeProductRuntime';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

export default function ProtectedLayout() {
  return (
    <AuthRouteBoundary kind="protected">
      <NativeProductRuntime>
        <NativeProtectedStack />
      </NativeProductRuntime>
    </AuthRouteBoundary>
  );
}
