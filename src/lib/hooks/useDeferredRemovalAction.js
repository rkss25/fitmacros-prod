import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const DEFAULT_SUCCESS_VISIBILITY_MS = 420;
const DEFAULT_REMOVAL_VISIBILITY_MS = 320;
const DEFAULT_ERROR_VISIBILITY_MS = 0;

export default function useDeferredRemovalAction({
  items = [],
  getKey = (item) => item?.id,
  successVisibilityMs = DEFAULT_SUCCESS_VISIBILITY_MS,
  removalVisibilityMs = DEFAULT_REMOVAL_VISIBILITY_MS,
  errorVisibilityMs = DEFAULT_ERROR_VISIBILITY_MS,
} = {}) {
  const [activeKey, setActiveKey] = useState('');
  const [state, setState] = useState('idle');
  const [snapshot, setSnapshot] = useState(null);
  const [snapshotIndex, setSnapshotIndex] = useState(-1);
  const [removingKey, setRemovingKey] = useState('');
  const activeKeyRef = useRef('');
  const successTimeoutRef = useRef(0);
  const removalTimeoutRef = useRef(0);
  const errorTimeoutRef = useRef(0);

  const clearAllTimers = useCallback(() => {
    window.clearTimeout(successTimeoutRef.current);
    window.clearTimeout(removalTimeoutRef.current);
    window.clearTimeout(errorTimeoutRef.current);
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  const visibleItems = useMemo(() => {
    if (!snapshot || !activeKey || !['loading', 'success', 'removing'].includes(state)) {
      return items;
    }

    const itemExists = items.some((item) => getKey(item) === activeKey);
    if (itemExists) {
      return items;
    }

    const insertionIndex = Math.max(0, Math.min(snapshotIndex, items.length));
    const nextItems = [...items];
    nextItems.splice(insertionIndex, 0, snapshot);
    return nextItems;
  }, [activeKey, getKey, items, snapshot, snapshotIndex, state]);

  function begin(item, index = -1) {
    const nextKey = getKey(item);

    if (!nextKey) {
      return false;
    }

    clearAllTimers();
    activeKeyRef.current = nextKey;
    setSnapshot(item);
    setSnapshotIndex(index);
    setActiveKey(nextKey);
    setRemovingKey('');
    setState('loading');
    return true;
  }

  function clear() {
    clearAllTimers();
    activeKeyRef.current = '';
    setActiveKey('');
    setState('idle');
    setSnapshot(null);
    setSnapshotIndex(-1);
    setRemovingKey('');
  }

  function fail(onAfterError) {
    clearAllTimers();
    setRemovingKey('');

    if (errorVisibilityMs <= 0) {
      clear();
      onAfterError?.();
      return;
    }

    setState('error');
    errorTimeoutRef.current = window.setTimeout(() => {
      clear();
      onAfterError?.();
    }, errorVisibilityMs);
  }

  function succeed(onAfterSuccess) {
    clearAllTimers();
    setRemovingKey('');
    setState('success');

    successTimeoutRef.current = window.setTimeout(() => {
      const keyToRemove = activeKeyRef.current;
      setState('removing');
      setRemovingKey(keyToRemove);

      removalTimeoutRef.current = window.setTimeout(() => {
        clear();
        onAfterSuccess?.();
      }, removalVisibilityMs);
    }, successVisibilityMs);
  }

  return {
    activeKey,
    removingKey,
    state,
    visibleItems,
    begin,
    fail,
    succeed,
  };
}
