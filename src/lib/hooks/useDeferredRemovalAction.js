import { useEffect, useMemo, useRef, useState } from 'react';

const DEFAULT_SUCCESS_VISIBILITY_MS = 340;

export default function useDeferredRemovalAction({
  items = [],
  getKey = (item) => item?.id,
  successVisibilityMs = DEFAULT_SUCCESS_VISIBILITY_MS,
} = {}) {
  const [activeKey, setActiveKey] = useState('');
  const [state, setState] = useState('idle');
  const [snapshot, setSnapshot] = useState(null);
  const [snapshotIndex, setSnapshotIndex] = useState(-1);
  const resetTimeoutRef = useRef(0);

  useEffect(() => {
    return () => {
      window.clearTimeout(resetTimeoutRef.current);
    };
  }, []);

  const visibleItems = useMemo(() => {
    if (!snapshot || state !== 'success' || !activeKey) {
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

    window.clearTimeout(resetTimeoutRef.current);
    setSnapshot(item);
    setSnapshotIndex(index);
    setActiveKey(nextKey);
    setState('loading');
    return true;
  }

  function fail() {
    window.clearTimeout(resetTimeoutRef.current);
    setActiveKey('');
    setState('idle');
    setSnapshot(null);
    setSnapshotIndex(-1);
  }

  function succeed(onAfterSuccess) {
    setState('success');
    resetTimeoutRef.current = window.setTimeout(() => {
      setActiveKey('');
      setState('idle');
      setSnapshot(null);
      setSnapshotIndex(-1);
      onAfterSuccess?.();
    }, successVisibilityMs);
  }

  return {
    activeKey,
    state,
    visibleItems,
    begin,
    fail,
    succeed,
  };
}
