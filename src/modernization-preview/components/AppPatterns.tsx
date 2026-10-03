import { Children, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { previewIcons, type PreviewSemanticIconName } from '../foundation/icons';
import { previewAuthenticatedSurfaceGeometry, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';
import { RecordRowShell, RecordVisualSlot } from './Records';
import { SwitchControl } from './Controls';

export function InsetSurface({
  children,
  tone = 'neutral',
  color,
  style,
  ...props
}: {
  children: ReactNode;
  tone?: 'neutral' | 'accent' | 'semantic';
  color?: string;
  style?: StyleProp<ViewStyle>;
} & ViewProps) {
  const theme = usePreviewTheme();
  const backgroundColor = tone === 'accent'
    ? theme.accent.surface
    : tone === 'semantic' && color
      ? `${color}18`
      : theme.colors.surfaceNeutral;
  return <View {...props} style={[styles.insetSurface, { backgroundColor }, style]}>{children}</View>;
}

export function NavigationRow({
  label,
  detail,
  icon,
  onPress,
  showForward = true,
  destructive = false,
}: {
  label: string;
  detail?: string;
  icon: PreviewSemanticIconName;
  onPress: () => void;
  showForward?: boolean;
  destructive?: boolean;
}) {
  const theme = usePreviewTheme();
  const Icon = previewIcons[icon];
  const Forward = previewIcons.forward;
  const iconColor = destructive ? theme.status.error : theme.colors.neutralIcon;
  return (
    <RecordRowShell
      leading={(
        <RecordVisualSlot size={34} label={`${label} icon`}>
          <Icon size={16} color={iconColor} />
        </RecordVisualSlot>
      )}
      title={label}
      detail={detail}
      onPress={onPress}
      trailing={showForward ? <Forward size={15} color={theme.colors.neutralIcon} /> : undefined}
      compact
    />
  );
}

export function PreferenceControlRow({
  icon,
  label,
  children,
}: {
  icon: PreviewSemanticIconName;
  label: string;
  children: ReactNode;
}) {
  const theme = usePreviewTheme();
  const Icon = previewIcons[icon];
  return (
    <View style={styles.preferenceRow}>
      <View style={styles.preferenceLabel}>
        <RecordVisualSlot size={34} label={`${label} icon`}>
          <Icon size={16} color={theme.colors.neutralIcon} />
        </RecordVisualSlot>
        <PreviewText variant="label" style={styles.preferenceText}>{label}</PreviewText>
      </View>
      <View style={styles.preferenceControl}>{children}</View>
    </View>
  );
}

export function ToggleSettingRow({
  label,
  detail,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  detail: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <RecordRowShell
      title={label}
      detail={detail}
      trailing={(
        <View style={{ opacity: disabled ? 0.55 : 1 }}>
          <SwitchControl
            label={label}
            value={value}
            onValueChange={disabled ? () => undefined : onChange}
          />
        </View>
      )}
    />
  );
}

export function MetricGrid({ children }: { children: ReactNode }) {
  return <View style={styles.metricGrid}>{children}</View>;
}

export function MetricPillRow({ children }: { children: ReactNode }) {
  return <View style={styles.metricPillRow}>{children}</View>;
}

export function MetricPill({
  value,
  icon,
  color,
}: {
  value: string;
  icon: ReactNode;
  color: string;
}) {
  return (
    <View style={[styles.metricPill, { backgroundColor: `${color}18` }]}>
      {icon}
      <PreviewText
        variant="caption"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.82}
        style={[styles.metricPillValue, { color }]}
      >
        {value}
      </PreviewText>
    </View>
  );
}

export function MetricCell({
  label,
  value,
  icon,
  color,
  tinted = false,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
  color?: string;
  tinted?: boolean;
}) {
  return (
    <View style={[styles.metricCell, tinted && { backgroundColor: color ? `${color}18` : 'rgba(127,127,127,0.08)' }]}>
      {icon}
      <PreviewText variant="label">{value}</PreviewText>
      <PreviewText variant="caption" tone="muted">{label}</PreviewText>
    </View>
  );
}

export function FieldGrid({ children, minWidth = 130 }: { children: ReactNode; minWidth?: number }) {
  return <View style={styles.fieldGrid}>{childrenArray(children, minWidth)}</View>;
}

function childrenArray(children: ReactNode, minWidth: number) {
  return Children.map(children, (child) => <View style={[styles.fieldCell, { minWidth }]}>{child}</View>);
}

export function ServiceStatus({ label = 'Operational', tone = 'success' }: { label?: string; tone?: 'success' | 'warning' | 'error' | 'info' }) {
  const theme = usePreviewTheme();
  const color = theme.status[tone];
  return (
    <View style={styles.statusRow}>
      <View style={[styles.statusDot, { backgroundColor: color }]} />
      <PreviewText variant="caption">{label}</PreviewText>
    </View>
  );
}

export function LegalBullet({ children }: { children: ReactNode }) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.legalBullet}>
      <View style={[styles.legalDot, { backgroundColor: theme.accent.foreground }]} />
      <View style={styles.legalCopy}>{children}</View>
    </View>
  );
}

export function StatusSummary({
  title,
  detail,
  icon = 'status',
  tone = 'success',
}: {
  title: string;
  detail: string;
  icon?: PreviewSemanticIconName;
  tone?: 'success' | 'warning' | 'error' | 'info';
}) {
  const theme = usePreviewTheme();
  const Icon = previewIcons[icon];
  return (
    <View style={styles.statusSummary}>
      <Icon size={28} color={theme.status[tone]} />
      <View style={styles.statusSummaryCopy}>
        <PreviewText variant="title">{title}</PreviewText>
        <PreviewText variant="caption" tone="muted">{detail}</PreviewText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  insetSurface: { borderRadius: previewAuthenticatedSurfaceGeometry.insetRadius },
  preferenceRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 3 },
  preferenceLabel: { flexDirection: 'row', gap: 8, alignItems: 'center', minWidth: 0 },
  preferenceText: { fontSize: 14, lineHeight: 18 },
  preferenceControl: { flexShrink: 1, maxWidth: '65%' },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.xs },
  metricPillRow: { width: '100%', flexDirection: 'row', gap: 5 },
  metricPill: {
    flex: 1,
    minWidth: 0,
    height: 32,
    borderRadius: previewRadii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 4,
  },
  metricPillValue: { flexShrink: 1, fontSize: 10.5, lineHeight: 12, fontWeight: '700', textAlign: 'center' },
  metricCell: { flex: 1, minWidth: 72, minHeight: 72, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 2, padding: previewSpacing.xs },
  fieldGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.sm },
  fieldCell: { flex: 1 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  legalBullet: { flexDirection: 'row', alignItems: 'flex-start', gap: previewSpacing.xs },
  legalDot: { width: 5, height: 5, borderRadius: 3, marginTop: 7 },
  legalCopy: { flex: 1 },
  statusSummary: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  statusSummaryCopy: { flex: 1 },
});
