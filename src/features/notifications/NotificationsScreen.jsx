import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';

import screenStyles from '../../components/layout/ScreenScaffold.module.css';
import styles from './NotificationsScreen.module.css';

export default function NotificationsScreen() {
  return (
    <section className={screenStyles.pageNoTop}>
      <div className={screenStyles.sections}>
        <div className={styles.sectionBlock}>
          <SectionHeader
            eyebrow="Inbox"
            title="Notifications"
            description="App updates and future reminders will appear here."
          />

          <Card variant="subtle">
            <EmptyState
              title="No notifications"
              description="This stays ready for future activity."
            />
          </Card>
        </div>
      </div>
    </section>
  );
}

function SectionHeader({ eyebrow, title, description }) {
  return (
    <div className={styles.headerRow}>
      <div className={styles.headerCopy}>
        <div className={styles.eyebrow}>{eyebrow}</div>
        <div className={styles.title}>{title}</div>
        <div className={styles.description}>{description}</div>
      </div>
    </div>
  );
}
