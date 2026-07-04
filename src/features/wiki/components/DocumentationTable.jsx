import styles from './DocumentationTable.module.css';

function getCellText(cell) {
  if (cell === null || cell === undefined) {
    return '';
  }

  if (typeof cell === 'object') {
    return [cell.label, cell.value, cell.note].filter(Boolean).join(' ');
  }

  return String(cell);
}

function renderCell(cell) {
  if (!cell || typeof cell !== 'object') {
    return cell;
  }

  if (cell.type === 'color') {
    return (
      <span className={styles.colorCell}>
        <span
          className={styles.colorSwatch}
          style={{ background: cell.value }}
          aria-hidden="true"
        />
        <span className={styles.colorCellText}>
          <span>{cell.label}</span>
          <code>{cell.value}</code>
          {cell.note ? <small>{cell.note}</small> : null}
        </span>
      </span>
    );
  }

  if (cell.type === 'code') {
    return <code>{cell.value}</code>;
  }

  return getCellText(cell);
}

export default function DocumentationTable({ columns = [], rows = [] }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={`${column}-${index}`}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={`${rowIndex}-${row.map(getCellText).join('-')}`}>
              {row.map((cell, cellIndex) => (
                <td key={`${getCellText(cell)}-${cellIndex}`}>{renderCell(cell)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
