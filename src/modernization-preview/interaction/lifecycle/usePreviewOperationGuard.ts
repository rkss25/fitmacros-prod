import { useCallback, useEffect, useRef } from 'react';

export function usePreviewOperationGuard() {
  const mountedRef = useRef(true);
  const generationRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      generationRef.current += 1;
    };
  }, []);

  const beginOperation = useCallback(() => {
    generationRef.current += 1;
    return generationRef.current;
  }, []);

  const invalidateOperations = useCallback(() => {
    generationRef.current += 1;
  }, []);

  const isOperationCurrent = useCallback((operationId: number) => (
    mountedRef.current && generationRef.current === operationId
  ), []);

  return {
    beginOperation,
    invalidateOperations,
    isOperationCurrent,
  } as const;
}
