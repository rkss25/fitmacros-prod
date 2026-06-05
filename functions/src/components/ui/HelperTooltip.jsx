import styles from './HelperTooltip.module.css';

export function HelperTooltipLabel({ text, style = {}, textStyle = {} }) {
  return (
    <span className={styles.labelWrap} style={style}>
      <span style={textStyle}>{text}</span>
    </span>
  );
}

export default function HelperTooltip() {
  return null;
}
