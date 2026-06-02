import styles from './FitmacrosBrand.module.css';

const LOGO_MARK_SRC = '/brand/fitmacros-mark.svg';

export default function FitmacrosBrand({
  as: Component = 'span',
  className = '',
  markOnly = false,
  size = 'md',
  ...props
}) {
  const classNames = [
    styles.brand,
    styles[`brandSize${capitalizeSize(size)}`] || styles.brandSizeMd,
    markOnly ? styles.brandMarkOnly : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classNames} {...props}>
      <img className={styles.mark} src={LOGO_MARK_SRC} alt="" aria-hidden="true" loading="eager" decoding="async" />
      {markOnly ? <span className={styles.srOnly}>fitmacros</span> : <span className={styles.wordmark}>fitmacros</span>}
    </Component>
  );
}

function capitalizeSize(size) {
  const normalizedSize = String(size || 'md').trim().toLowerCase();
  return normalizedSize ? `${normalizedSize.charAt(0).toUpperCase()}${normalizedSize.slice(1)}` : 'Md';
}
