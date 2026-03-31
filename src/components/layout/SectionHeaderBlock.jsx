import {
  sectionDescriptionTextStyle,
  sectionEyebrowTextStyle,
  sectionHeaderCopyLayoutStyle,
  sectionHeaderMetaTextStyle,
  sectionHeaderRowLayoutStyle,
  sectionTitleTextStyle,
} from './screenLayout';

export default function SectionHeaderBlock({
  eyebrow,
  title,
  description,
  action = null,
  trailing = null,
  metaAlign = 'end',
}) {
  const meta = action ?? trailing ?? null;

  return (
    <div style={sectionHeaderRowLayoutStyle}>
      <div style={sectionHeaderCopyLayoutStyle}>
        {eyebrow ? <div style={sectionEyebrowTextStyle}>{eyebrow}</div> : null}
        {title ? <div style={sectionTitleTextStyle}>{title}</div> : null}
        {description ? (
          <div style={sectionDescriptionTextStyle}>{description}</div>
        ) : null}
      </div>

      {meta ? (
        <div
          style={{
            ...sectionHeaderMetaWrapStyle,
            justifyContent: metaAlign === 'start' ? 'flex-start' : 'flex-end',
            textAlign: metaAlign === 'start' ? 'left' : 'right',
          }}
        >
          {meta}
        </div>
      ) : null}
    </div>
  );
}

const sectionHeaderMetaWrapStyle = {
  ...sectionHeaderMetaTextStyle,
  display: 'inline-flex',
  alignItems: 'flex-start',
  gap: 'var(--space-1)',
  minHeight: 18,
  flexShrink: 0,
};

// FILE: /src/components/layout/SectionHeaderBlock.jsx