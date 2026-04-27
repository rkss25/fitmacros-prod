import { ArrowRight } from 'lucide-react';

import MiniStatCard from '../../../components/ui/MiniStatCard';
import {
  sectionDescriptionTextStyle,
  sectionEyebrowTextStyle,
  sectionHeaderCopyLayoutStyle,
  sectionHeaderRowLayoutStyle,
  sectionTitleTextStyle,
} from '../../../components/layout/screenLayout';

export default function ProfileStickySummary({
  compact = false,
  isOnboarding,
  statusText,
  summaryFacts,
  macroFacts,
  supportItems,
  workspaceTitle,
  workspaceDescription,
}) {
  const topCards = [...summaryFacts, ...macroFacts];

  return (
    <div style={stickyWrapStyle}>
      <div style={sectionHeaderRowLayoutStyle}>
        <div style={copyColumnStyle}>
          <div style={sectionEyebrowTextStyle}>Profile</div>
          <div style={titleRowStyle}>
            <div style={titleStyle}>{workspaceTitle}</div>
            <div style={contextStyle}>
              <span>
                {isOnboarding
                  ? 'One-screen onboarding'
                  : 'Saved profile controls'}
              </span>
              <ArrowRight size={11} strokeWidth={2.2} />
              <span>{statusText}</span>
            </div>
          </div>
          {!compact ? (
            <div style={workspaceSummaryTextStyle}>{workspaceDescription}</div>
          ) : null}
        </div>
      </div>

      <div style={compact ? compactSummaryGridStyle : summaryGridStyle}>
        {topCards.map((item) => (
          <MiniStatCard
            key={item.key}
            icon={item.icon}
            label={item.label}
            value={item.value}
          />
        ))}
      </div>

      {!compact ? (
        <div style={supportRowStyle}>
          {supportItems.map(({ key, ...item }) => (
            <SupportChip key={key} {...item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function SupportChip({ icon: Icon, label }) {
  return (
    <div style={supportChipStyle}>
      {Icon ? (
        <span style={supportChipIconStyle}>
          <Icon size={10} strokeWidth={2.1} />
        </span>
      ) : null}
      <span style={supportChipLabelStyle}>{label}</span>
    </div>
  );
}

const stickyWrapStyle = {
  display: 'grid',
  gap: 8,
};

const copyColumnStyle = {
  ...sectionHeaderCopyLayoutStyle,
  gap: 3,
};

const titleRowStyle = {
  display: 'grid',
  gap: 2,
};

const titleStyle = {
  ...sectionTitleTextStyle,
  fontSize: '14px',
};

const contextStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  flexWrap: 'wrap',
  fontSize: '11px',
  lineHeight: 1.3,
  color: 'var(--text-muted)',
};

const workspaceSummaryTextStyle = {
  ...sectionDescriptionTextStyle,
  maxWidth: 720,
};

const summaryGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 8,
};

const compactSummaryGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 8,
};

const supportRowStyle = {
  display: 'flex',
  gap: 8,
  flexWrap: 'wrap',
};

const supportChipStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  minHeight: 28,
  padding: '0 10px',
  borderRadius: '999px',
  border: '1px solid var(--divider)',
  background: 'color-mix(in srgb, var(--surface) 94%, transparent)',
  color: 'var(--text-muted)',
};

const supportChipIconStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--text-muted-ui)',
};

const supportChipLabelStyle = {
  fontSize: '11px',
  fontWeight: 500,
  lineHeight: 1.2,
};
