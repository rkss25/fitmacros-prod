import { useEffect, useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { SvgUri } from 'react-native-svg';

import { Button, Card, Pressable, Text } from '@/components/primitives';
import { radiusTokens, spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { PROFILE_AVATAR_OPTIONS, resolveProfileAvatarDisplaySrc } from '@/components/ui/profileAvatarOptions';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import {
  deleteProfilePhoto,
  isEmbeddedProfilePhoto,
  isSelfHostedProfileAvatar,
  uploadProfilePhoto,
} from '@/lib/firebase/profilePhotoRepo.native';
import { reserveUsageQuota, usageQuotaTypes } from '@/lib/firebase/usageQuotaApi.native';
import { prepareNativeProfilePhoto } from './nativeProfilePhoto';

type ProfileAvatarEditorProps = {
  uid: string;
  displayName?: string;
  photoReference?: string;
  disabled?: boolean;
  onSavePhoto(reference: string, focus?: unknown): Promise<unknown>;
};

function getInitial(displayName = '') {
  const normalized = String(displayName || '').trim();
  return (normalized[0] || 'F').toUpperCase();
}

export default function ProfileAvatarEditor({
  uid,
  displayName = '',
  photoReference = '',
  disabled = false,
  onSavePhoto,
}: ProfileAvatarEditorProps) {
  const theme = useFitmacrosTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [localReference, setLocalReference] = useState(String(photoReference || ''));
  const initial = useMemo(() => getInitial(displayName), [displayName]);
  useEffect(() => {
    setLocalReference(String(photoReference || ''));
  }, [photoReference, uid]);

  const activeReference = localReference || String(photoReference || '');
  const isPreset = isSelfHostedProfileAvatar(activeReference);
  const isEmbedded = isEmbeddedProfilePhoto(activeReference);
  const displayUri = isPreset ? `https://fitmacros.app${resolveProfileAvatarDisplaySrc(activeReference)}` : activeReference;

  async function persistReference(reference: string) {
    const saved = await onSavePhoto(reference, null);
    if (!saved) throw new Error('Unable to save your profile photo right now.');
    setLocalReference(reference);
    void triggerNativeHaptic('success');
  }

  async function reserveChange() {
    const quota = await reserveUsageQuota(usageQuotaTypes.profilePhotoChange);
    if (!quota.allowed) {
      throw new Error(quota.error || 'Profile photo change limit reached. Try again later.');
    }
  }

  async function savePickedPhoto(uri: string) {
    setBusy(true);
    setError('');
    try {
      await reserveChange();
      const prepared = await prepareNativeProfilePhoto(uri);
      const reference = await uploadProfilePhoto(uid, prepared);
      await persistReference(reference);
    } catch (caught) {
      setError(String((caught as Error | null)?.message || 'Unable to save your profile photo right now.'));
    } finally {
      setBusy(false);
    }
  }

  async function choosePhoto() {
    if (!uid || disabled || busy) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('Allow photo-library access to choose a profile photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      await savePickedPhoto(result.assets[0].uri);
    }
  }

  async function takePhoto() {
    if (!uid || disabled || busy) return;
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setError('Allow camera access to take a profile photo.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
      cameraType: ImagePicker.CameraType.front,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      await savePickedPhoto(result.assets[0].uri);
    }
  }

  async function selectPreset(reference: string) {
    if (!uid || disabled || busy || !reference) return;
    setBusy(true);
    setError('');
    try {
      await deleteProfilePhoto(uid);
      await persistReference(reference);
    } catch (caught) {
      setError(String((caught as Error | null)?.message || 'Unable to save this avatar right now.'));
    } finally {
      setBusy(false);
    }
  }

  async function removePhoto() {
    if (!uid || disabled || busy || !activeReference) return;
    setBusy(true);
    setError('');
    try {
      await deleteProfilePhoto(uid);
      await persistReference('');
    } catch (caught) {
      setError(String((caught as Error | null)?.message || 'Unable to remove your profile photo right now.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card style={styles.stack}>
      <Text variant="sectionTitle">Profile photo</Text>
      <View style={styles.avatarRow}>
        <View
          accessible
          accessibilityLabel="Current profile photo"
          style={[
            styles.avatar,
            { backgroundColor: theme.colors.surfaceSubtle, borderColor: theme.colors.divider },
          ]}
        >
          {isPreset ? (
            <SvgUri accessibilityLabel="Current profile avatar" width="100%" height="100%" uri={displayUri} />
          ) : isEmbedded ? (
            <Image accessibilityLabel="Current profile photo" source={{ uri: displayUri }} resizeMode="cover" style={styles.image} />
          ) : (
            <Text variant="metric" tone="accent">{initial}</Text>
          )}
        </View>
        <View style={styles.actions}>
          <Button size="small" disabled={disabled || busy} onPress={() => void choosePhoto()}>Choose photo</Button>
          <Button size="small" variant="secondary" disabled={disabled || busy} onPress={() => void takePhoto()}>Take photo</Button>
          {activeReference ? (
            <Button size="small" variant="plain" disabled={disabled || busy} onPress={() => void removePhoto()}>Remove</Button>
          ) : null}
        </View>
      </View>
      <Text variant="caption" tone="secondary">Or choose a fitmacros avatar.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presets}>
        {PROFILE_AVATAR_OPTIONS.map((option) => {
          const selected = activeReference === option.src || activeReference === option.legacySrc;
          const uri = `https://fitmacros.app${option.displaySrc}`;
          return (
            <Pressable
              key={option.id}
              accessibilityLabel={`${option.label} avatar${selected ? ', selected' : ''}`}
              accessibilityState={{ selected }}
              disabled={disabled || busy}
              onPress={() => void selectPreset(option.src)}
              style={({ pressed }) => [
                styles.presetButton,
                {
                  backgroundColor: selected ? theme.colors.surfaceSubtle : theme.colors.surface,
                  borderColor: selected ? theme.colors.accent : theme.colors.divider,
                  opacity: pressed ? 0.76 : 1,
                },
              ]}
            >
              <SvgUri width={44} height={44} uri={uri} />
              <Text variant="micro" tone={selected ? 'accent' : 'secondary'} numberOfLines={1}>{option.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {busy ? <Text variant="caption" tone="secondary">Updating profile photo…</Text> : null}
      {error ? <Text variant="caption" tone="danger" accessibilityRole="alert">{error}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacingTokens.md },
  avatarRow: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.lg },
  avatar: {
    alignItems: 'center',
    borderRadius: radiusTokens.pill,
    borderWidth: 1,
    height: 88,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 88,
  },
  image: { height: '100%', width: '100%' },
  actions: { alignItems: 'flex-start', flex: 1, gap: spacingTokens.sm },
  presets: { gap: spacingTokens.sm, paddingVertical: spacingTokens.xs },
  presetButton: {
    borderRadius: radiusTokens.md,
    borderWidth: 1,
    gap: spacingTokens.xs,
    padding: spacingTokens.sm,
    width: 72,
  },
});
