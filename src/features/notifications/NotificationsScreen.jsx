import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import {
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionDescriptionTextStyle,
  sectionEyebrowTextStyle,
  sectionHeaderCopyLayoutStyle,
  sectionHeaderRowLayoutStyle,
  sectionTitleTextStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';

export default function NotificationsScreen() {
  return (
    <section style={pageLayoutStyle}>
      <div style={sectionsLayoutStyle}>
        <div style={sectionBlockLayoutStyle}>
          <SectionHeader
            eyebrow="Inbox"
            title="Notifications"
            description="App updates and future reminders will appear here."
          />

          <Card>
            <EmptyState
              title="No notifications"
              description="This stays ready for future activity."
              align="left"
            />
          </Card>
        </div>
      </div>
    </section>
  );
}

function SectionHeader({ eyebrow, title, description }) {
  return (
    <div style={sectionHeaderRowLayoutStyle}>
      <div style={sectionHeaderCopyLayoutStyle}>
        <div style={sectionEyebrowTextStyle}>{eyebrow}</div>
        <div style={sectionTitleTextStyle}>{title}</div>
        <div style={sectionDescriptionTextStyle}>{description}</div>
      </div>
    </div>
  );
}

// FILE: /src/features/notifications/NotificationsScreen.jsx
