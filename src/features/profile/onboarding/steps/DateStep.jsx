import QuestionFrame from '../components/QuestionFrame';
import DateSelectField from '../components/DateSelectField';
import styles from '../components/OnboardingShared.module.css';
import {
  MONTH_OPTIONS,
  buildIsoDate,
  clampNumber,
  getDaysInMonth,
  getYears,
  parseNumber,
  safeDateParts,
} from '../utils';

export default function DateStep({ infoForm, updateInfoField }) {
  const parts = safeDateParts(infoForm.dateOfBirth);
  const years = getYears();
  const days = Array.from({ length: getDaysInMonth(parts.monthIndex, parts.year) }, (_, index) => index + 1);

  function updateDate(nextParts) {
    const monthDays = getDaysInMonth(nextParts.monthIndex, nextParts.year);
    const safeDay = clampNumber(nextParts.day, 1, monthDays);
    updateInfoField('dateOfBirth', buildIsoDate(nextParts.year, nextParts.monthIndex, safeDay));
  }

  return (
    <QuestionFrame title="When is your birthday?" description="Used only to improve your starting calorie estimate.">
      <div className={styles.dateGrid}>
        <DateSelectField
          label="Day"
          value={parts.day}
          options={days.map((value) => ({ value, label: String(value).padStart(2, '0') }))}
          onChange={(value) => updateDate({ ...parts, day: parseNumber(value, parts.day) })}
        />
        <DateSelectField
          label="Month"
          value={parts.monthIndex}
          options={MONTH_OPTIONS}
          onChange={(value) => updateDate({ ...parts, monthIndex: parseNumber(value, parts.monthIndex) })}
        />
        <DateSelectField
          label="Year"
          value={parts.year}
          options={years.map((year) => ({ value: year, label: String(year) }))}
          onChange={(value) => updateDate({ ...parts, year: parseNumber(value, parts.year) })}
        />
      </div>
    </QuestionFrame>
  );
}
