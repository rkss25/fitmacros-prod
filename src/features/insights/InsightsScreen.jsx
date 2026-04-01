import { useMemo, useState } from 'react';

export default function InsightsScreen() {
  const [range, setRange] = useState('14');

  const rangeLabel = useMemo(() => {
    const today = new Date();
    const end = today.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const startDate = new Date();
    startDate.setDate(today.getDate() - parseInt(range));

    const start = startDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    return `RANGE ${start} — ${end}`;
  }, [range]);

  return (
    <section style={containerStyle}>
      {/* ===== TOP SECTION (SELF-CONTAINED) ===== */}
      <div style={topWrapperStyle}>
        <div style={buttonRowStyle}>
          <RangeButton value="7" label="7D" active={range} onClick={setRange} />
          <RangeButton
            value="14"
            label="14D"
            active={range}
            onClick={setRange}
          />
          <RangeButton
            value="30"
            label="30D"
            active={range}
            onClick={setRange}
          />
          <RangeButton
            value="90"
            label="90D"
            active={range}
            onClick={setRange}
          />
          <RangeButton
            value="custom"
            label="CUSTOM"
            active={range}
            onClick={setRange}
          />
        </div>

        <div style={rangeLabelStyle}>{rangeLabel}</div>
      </div>

      {/* ===== BODY ===== */}
      <div style={cardStyle}>
        <div style={titleStyle}>Insights is being rebuilt</div>
        <div style={textStyle}>Coming soon</div>
      </div>
    </section>
  );
}

/* ================= COMPONENTS ================= */

function RangeButton({ value, label, active, onClick }) {
  const isActive = active === value;

  return (
    <button
      onClick={() => onClick(value)}
      style={{
        ...buttonStyle,
        ...(isActive ? activeButtonStyle : {}),
      }}
    >
      {label}
    </button>
  );
}

/* ================= STYLES ================= */

const containerStyle = {
  display: 'grid',
  gap: 12,
};

const topWrapperStyle = {
  display: 'grid',
  gap: 8,
};

const buttonRowStyle = {
  display: 'flex',
  gap: 8,
  overflowX: 'auto',
};

const buttonStyle = {
  padding: '8px 12px',
  borderRadius: 12,
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
  fontSize: 12,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
};

const activeButtonStyle = {
  background: 'var(--surface-strong)',
  fontWeight: 600,
};

const rangeLabelStyle = {
  padding: '6px 10px',
  borderRadius: 8,
  border: '1px solid var(--divider)',
  fontSize: 12,
  color: 'var(--text-muted)',
};

const cardStyle = {
  border: '1px solid var(--divider)',
  borderRadius: 12,
  padding: 16,
  display: 'grid',
  gap: 6,
};

const titleStyle = {
  fontSize: 14,
  fontWeight: 600,
};

const textStyle = {
  fontSize: 13,
  color: 'var(--text-muted)',
};
