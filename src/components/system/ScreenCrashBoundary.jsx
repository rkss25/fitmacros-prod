import ErrorBoundary from './ErrorBoundary';

export default function ScreenCrashBoundary({
  children,
  boundaryName = 'screen',
  resetKeys = [],
  title = 'This screen ran into a problem',
  description = 'This part of fitmacros failed unexpectedly. Try again and keep using the rest of the app.',
}) {
  return (
    <ErrorBoundary
      scope="screen"
      boundaryName={boundaryName}
      resetKeys={resetKeys}
      title={title}
      description={description}
      showReload={false}
    >
      {children}
    </ErrorBoundary>
  );
}
