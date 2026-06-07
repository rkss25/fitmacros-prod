import PublicDocumentShell from '../../components/layout/public/PublicDocumentShell';

const installSections = [
  {
    title: 'Install from your browser',
    body: 'fitmacros is available now as an installable web app. Install it from your browser to open fitmacros from your home screen or app launcher.',
    bullets: [
      'iPhone and iPad: open fitmacros in Safari, tap Share, then choose Add to Home Screen.',
      'Android and desktop Chrome: open fitmacros in Chrome, then choose Install App from the browser menu or install icon.',
      'Installed mode keeps the same secure Google sign-in and online Firebase data.',
    ],
  },
  {
    title: 'App Store',
    body: 'The native iOS App Store version is coming soon. Use the browser install option for now.',
  },
  {
    title: 'Google Play',
    body: 'The native Android Google Play version is coming soon. Use the browser install option for now.',
  },
  {
    title: 'Offline status',
    body: 'fitmacros can reopen the app shell when supported by your browser cache, but live account data and food logging need connection.',
    bullets: [
      'Nothing is queued while offline.',
      'Reconnect before saving logs, templates, or account changes.',
    ],
  },
];

export default function PwaInstallHelpScreen({ action = null }) {
  return (
    <PublicDocumentShell
      eyebrow="Install"
      title="Install App"
      description="Install fitmacros from your browser today. Native App Store and Google Play versions are coming soon."
      sections={installSections}
      utility={action}
    />
  );
}
