# Help and legal surface architecture

This implementation keeps the signed-out experience and the signed-in app shell consistent without introducing a router migration.

## Signed-out behavior

- `/` shows the login page inside a public chrome wrapper.
- Public informational pages (`/about`, `/faq`, `/support`, `/terms`, `/privacy`, etc.) render inside the same public chrome.
- The public chrome includes:
  - compact top bar with brand + Login action
  - centered content area using the same content-width system as the app
  - compact footer links

## Signed-in behavior

- Help, company, and legal pages render inside the normal app shell.
- Top nav and bottom nav remain visible.
- These pages use the shared `ContentPageScreen` pattern so they feel like product screens rather than external website pages.

## Design direction

- Neutral dark/light surfaces are preferred over heavily blue-tinted panels.
- Informational pages should follow the same hierarchy style as app screens:
  - eyebrow
  - title
  - short supporting description
  - compact section cards
