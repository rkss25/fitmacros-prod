import styles from './PublicSubmissionForm.module.css';

export default function PublicFormSubmitState({ error = '' }) {
  if (!error) return null;
  return <p className={styles.submitMessage} role="alert">{error}</p>;
}
