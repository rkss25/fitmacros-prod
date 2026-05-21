import styles from './FoodEntryList.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function FoodEntryListItem({
  children,
  removing = false,
  className = '',
}) {
  return (
    <div
      className={joinClassNames(
        styles.entryShell,
        removing ? styles.entryShellRemoving : '',
        className
      )}
    >
      {children}
    </div>
  );
}
