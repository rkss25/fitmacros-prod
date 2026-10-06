import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PREVIEW_SEARCH_INDEX } from '../navigation/routes';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewRoute } from '../state/types';
import { SearchField } from './Controls';
import { ModalComposerShell } from './Overlays';
import { PreviewText } from './PreviewText';

export function PreviewSearchOverlay() {
  const theme = usePreviewTheme();
  const { dispatch } = usePreviewState();
  const [query, setQuery] = useState('');
  const [activeSearchIndex, setActiveSearchIndex] = useState(-1);
  const Forward = previewIcons.forward;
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

  return (
    <ModalComposerShell title="Search" closeLabel="Close search" maxWidth={560} onClose={close}>
      <SearchField
        value={query}
        onChangeText={(value) => {
          setQuery(value);
          setActiveSearchIndex(-1);
        }}
        placeholder="Search fitmacros"
        autoFocus
        onEscape={close}
        onKeyPress={(key) => {
          if (key === 'ArrowDown') setActiveSearchIndex((current) => searchResults.length ? Math.min(current + 1, searchResults.length - 1) : -1);
          else if (key === 'ArrowUp') setActiveSearchIndex((current) => current <= 0 ? -1 : current - 1);
          else if (key === 'Enter') activate();
        }}
        onSubmit={() => activate()}
      />
      {query.trim() ? (
        <View style={styles.searchResults}>
          {searchResults.length ? searchResults.map((item, index) => {
            const Icon = previewIcons[item.icon];
            const active = index === activeSearchIndex;
            return (
              <Pressable
                key={item.route}
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.label}`}
                onPress={() => activate(item.route)}
                style={({ pressed }) => [
                  styles.searchResult,
                  { backgroundColor: active || pressed ? theme.colors.surfaceSoft : 'transparent' },
                ]}
              >
                <Icon size={16} color={theme.accent.foreground} />
                <View style={styles.searchResultCopy}>
                  <PreviewText variant="label" numberOfLines={1} style={styles.searchResultTitle}>{item.label}</PreviewText>
                  <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.searchResultDetail}>{item.description}</PreviewText>
                </View>
                <Forward size={14} color={theme.colors.neutralIcon} />
              </Pressable>
            );
          }) : (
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
  searchResult: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  searchResultCopy: { flex: 1, minWidth: 0 },
  searchResultTitle: { fontSize: 12.5, lineHeight: 16, fontWeight: '600' },
  searchResultDetail: { fontSize: 10.5, lineHeight: 14 },
  searchEmpty: { paddingHorizontal: 12, paddingVertical: 14, textAlign: 'center' },
});
