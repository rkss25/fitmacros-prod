import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PREVIEW_SEARCH_INDEX } from '../navigation/routes';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewRoute } from '../state/types';
import { NavigationRow } from './AppPatterns';
import { SearchField } from './Controls';
import { ModalComposerShell } from './Overlays';
import { PreviewText } from './PreviewText';

export function PreviewSearchOverlay() {
  const { dispatch } = usePreviewState();
  const [query, setQuery] = useState('');
  const [activeSearchIndex, setActiveSearchIndex] = useState(-1);
  const close = () => dispatch({ type: 'SET_OVERLAY', overlay: null });
  const searchResults = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return PREVIEW_SEARCH_INDEX
      .filter((item) => item.group !== 'preview')
      .filter((item) => [item.label, item.description, ...item.keywords].join(' ').toLowerCase().includes(normalized))
      .slice(0, 6);
  }, [query]);

  const activate = (route?: PreviewRoute) => {
    const selected = route || searchResults[activeSearchIndex >= 0 ? activeSearchIndex : 0]?.route;
    if (!selected) return;
    dispatch({ type: 'NAVIGATE', route: selected });
  };

  const searchInputId = 'fitmacros-preview-search-input';

  return (
    <ModalComposerShell
      title="Search"
      closeLabel="Close search"
      maxWidth={560}
      initialFocus="first"
      initialFocusTargetId={searchInputId}
      onClose={close}
    >
      <SearchField
        value={query}
        onChangeText={(value) => {
          setQuery(value);
          setActiveSearchIndex(-1);
        }}
        placeholder="Search fitmacros"
        nativeID={searchInputId}
        onKeyPress={(key) => {
          if (key === 'ArrowDown') setActiveSearchIndex((current) => searchResults.length ? Math.min(current + 1, searchResults.length - 1) : -1);
          else if (key === 'ArrowUp') setActiveSearchIndex((current) => current <= 0 ? -1 : current - 1);
          else if (key === 'Enter') activate();
        }}
        onSubmit={() => activate()}
      />
      {query.trim() ? (
        <View style={styles.searchResults}>
          {searchResults.length ? searchResults.map((item, index) => (
            <NavigationRow
              key={item.route}
              label={item.label}
              detail={item.description}
              icon={item.icon}
              selected={index === activeSearchIndex}
              accessibilityLabel={`Open ${item.label}`}
              onPress={() => activate(item.route)}
            />
          )) : (
            <PreviewText variant="caption" tone="muted" style={styles.searchEmpty}>No matching pages or features.</PreviewText>
          )}
        </View>
      ) : (
        <PreviewText variant="caption" tone="muted">Search pages, settings, and Preview features.</PreviewText>
      )}
    </ModalComposerShell>
  );
}

const styles = StyleSheet.create({
  searchResults: { gap: 4 },
  searchEmpty: { paddingHorizontal: 12, paddingVertical: 14, textAlign: 'center' },
});
