import useInteractiveSurfaceState from '../../../lib/hooks/useInteractiveSurfaceState';

function InstagramIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/></svg>;
}

function FacebookIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>;
}

function TikTokIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.82A4.28 4.28 0 0 1 13.4 2h-3.1v13.67a2.6 2.6 0 1 1-1.82-2.48V10a5.81 5.81 0 1 0 5.02 5.77V9.34A7.36 7.36 0 0 0 17.7 11V7.72a4.33 4.33 0 0 1-1.1-1.9z"/></svg>;
}

function YouTubeIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.96-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>;
}

const socialLinks = [
  { label: 'Instagram', href: 'https://instagram.com', icon: InstagramIcon },
  { label: 'Facebook', href: 'https://facebook.com', icon: FacebookIcon },
  { label: 'TikTok', href: 'https://tiktok.com', icon: TikTokIcon },
  { label: 'YouTube', href: 'https://youtube.com', icon: YouTubeIcon },
];

function PublicSocialLink({ item, className = '' }) {
  const Icon = item.icon;
  const { hovered, focused, pressed, interactionHandlers } = useInteractiveSurfaceState({ preventPointerFocus: true });

  function clearTouchFocus(event) {
    interactionHandlers.onPointerUp?.(event);
    event.currentTarget?.blur?.();
  }

  function handleClick(event) {
    event.currentTarget?.blur?.();
  }

  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      className={['fm-public-social-link', className].filter(Boolean).join(' ')}
      aria-label={item.label}
      title={item.label}
      data-hovered={hovered ? 'true' : 'false'}
      data-focused={focused ? 'true' : 'false'}
      data-pressed={pressed ? 'true' : 'false'}
      data-no-press="true"
      {...interactionHandlers}
      onPointerUp={clearTouchFocus}
      onTouchEnd={clearTouchFocus}
      onClick={handleClick}
    >
      <Icon />
    </a>
  );
}

export default function PublicSocialLinks({ className = '', linkClassName = '' }) {
  return (
    <div className={className || undefined}>
      {socialLinks.map((item) => (
        <PublicSocialLink key={item.label} item={item} className={linkClassName} />
      ))}
    </div>
  );
}
