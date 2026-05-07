export default function InlineNotice({
  children,
  title = '',
  description = '',
  compact = false,
  actions = null,
  align = 'left',
  variant = 'info',
  className = '',
  style,
  ...restProps
}) {
  const rootClassName = [
    'fm-inline-notice',
    `fm-inline-notice--${variant}`,
    compact ? 'fm-inline-notice--compact' : '',
    align === 'center' ? 'fm-inline-notice--center' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = children ?? description;

  return (
    <div className={rootClassName} style={style} {...restProps}>
      <div className="fm-inline-notice__content">
        {title ? <div className="fm-inline-notice__title">{title}</div> : null}
        {content ? (
          <div className="fm-inline-notice__description">{content}</div>
        ) : null}
      </div>
      {actions ? <div className="fm-inline-notice__actions">{actions}</div> : null}
    </div>
  );
}
