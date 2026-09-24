import DeleteAccountFlow from '@/features/account/universal/DeleteAccountFlow';
import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useIsAdmin } from '@/stores/authStore.selectors';
import { useAccent, useSetAccentAction, useSetThemeAction, useTheme } from '@/stores/uiStore.selectors';
import useConsentPreferences from '@/lib/hooks/useConsentPreferences';
import { Action, Choices, Copy, Panel, Sheet } from './ExperiencePrimitives';

const groups = [
  { title: 'Your account', items: [['Profile & nutrition targets', '/profile'], ['Premium & billing', '/premium'], ['Notifications', '/notifications']] },
  { title: 'Help & information', items: [['Help & troubleshooting', '/support'], ['Frequently asked questions', '/faq'], ['Send feedback', '/feedback'], ['Contact', '/contact'], ['Service status', '/status'], ['Install fitmacros', '/install-app']] },
  { title: 'Legal', items: [['Privacy policy', '/privacy'], ['Cookie policy', '/cookies'], ['Terms of service', '/terms']] },
];

export default function ExperienceSettings() {
  const [deleting, setDeleting] = useState(false);
  const [open, setOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const session = useAuthSession();
  const admin = useIsAdmin();
  const theme = useTheme();
  const accent = useAccent();
  const setTheme = useSetThemeAction();
  const setAccent = useSetAccentAction();
  const { consent, savePreferences } = useConsentPreferences();
  function navigate(path: string) { setOpen(false); router.navigate(path as never); }
  return <><Action label="Settings" onPress={() => { setOpen(true); setDeleting(false); setConfirmLogout(false); setError(''); }} /><Sheet open={open} title="Make it yours" onClose={() => setOpen(false)} busy={busy}>
    {deleting ? <DeleteAccountFlow onBack={() => setDeleting(false)} /> : <>
    <Choices label="Appearance" value={theme} options={[{ key: 'system', label: 'System' }, { key: 'light', label: 'Light' }, { key: 'dark', label: 'Dark' }]} onChange={setTheme} />
    <Choices label="Accent" value={accent} options={[{ key: 'green', label: 'Green' }, { key: 'blue', label: 'Blue' }, { key: 'pink', label: 'Pink' }, { key: 'breakfast', label: 'Violet' }, { key: 'lunch', label: 'Sky blue' }, { key: 'dinner', label: 'Orange' }]} onChange={setAccent} />
    {groups.map(group => <Panel key={group.title}><Copy large>{group.title}</Copy>{group.items.map(([label, path]) => <Action key={path} label={label} onPress={() => navigate(path)} />)}</Panel>)}
    <Panel><Copy large>Privacy choices</Copy><Copy muted>Essential services stay on. Choose whether to allow optional analytics and advertising on this device.</Copy><Choices label="Analytics" value={consent?.analytics ? 'on' : 'off'} options={[{ key: 'off', label: 'Off' }, { key: 'on', label: 'On' }]} onChange={value => savePreferences({ analytics: value === 'on', marketing: Boolean(consent?.marketing) })} /><Choices label="Advertising" value={consent?.marketing ? 'on' : 'off'} options={[{ key: 'off', label: 'Off' }, { key: 'on', label: 'On' }]} onChange={value => savePreferences({ analytics: Boolean(consent?.analytics), marketing: value === 'on' })} /></Panel>
    {admin ? <Panel><Copy large>Administration</Copy><Action label="Admin" onPress={() => navigate('/admin')} /><Action label="Wiki" onPress={() => navigate('/wiki')} /></Panel> : null}
    <Action label="Delete account" danger onPress={() => setDeleting(true)} />
    {confirmLogout ? <Panel><Copy>Sign out of fitmacros on this device?</Copy><View style={{ gap: 10 }}><Action label={busy ? 'Signing out…' : 'Confirm sign out'} disabled={busy} danger onPress={async () => { setBusy(true); try { await session.logout(); setOpen(false); } catch { setError('Unable to sign out. Please try again.'); } finally { setBusy(false); } }} /><Action label="Stay signed in" disabled={busy} onPress={() => setConfirmLogout(false)} /></View></Panel> : <Action label="Sign out" onPress={() => setConfirmLogout(true)} />}
    {error ? <Copy>{error}</Copy> : null}
  </>}
  </Sheet></>;
}
