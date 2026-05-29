import EditableAvatar from '../../../components/ui/EditableAvatar';
import MiniStatCard from '../../../components/ui/MiniStatCard';
import SummaryFieldSection from '../../../components/ui/SummaryFieldSection';
import Button from '../../../components/ui/Button';
import { appIcons } from '../../../components/ui/appIcons';
import styles from './ProfileOverviewPanel.module.css';

export default function ProfileOverviewPanel({
  displayName = '',
  goalSummary = '',
  photoSrc = '',
  gender = '',
  miniStats = [],
  profileFields = [],
  targetFields = [],
  photoUploading = false,
  isBusy = false,
  onEditProfile,
  onPhotoFileSelected,
}) {
  const resolvedName = displayName || 'Your profile';

  return (
    <div className={styles.profileView}>
      <section className={styles.hero} aria-label="Profile summary">
        <EditableAvatar
          imageSrc={photoSrc}
          fallbackGender={gender}
          uploading={photoUploading}
          disabled={isBusy}
          onFileSelected={onPhotoFileSelected}
        />

        <div className={styles.identityCopy}>
          <h1 className={styles.profileName}>{resolvedName}</h1>
          <p className={styles.goalSummary}>{goalSummary || 'Profile setup in progress'}</p>
        </div>

        <div className={styles.miniStatsGrid}>
          {miniStats.map((item) => (
            <MiniStatCard
              key={item.key || item.label}
              icon={item.icon}
              label={item.label}
              value={item.value}
              className={styles.miniStatCard}
            />
          ))}
        </div>

        <Button
          variant="secondary"
          compact
          noPressEffect
          disabled={isBusy}
          onClick={onEditProfile}
          className={styles.editButton}
        >
          Edit profile
        </Button>
      </section>

      <SummaryFieldSection
        icon={appIcons.profile.current}
        title="Profile"
        fields={profileFields}
      />

      <SummaryFieldSection
        icon={appIcons.profile.target}
        title="Targets"
        fields={targetFields}
      />
    </div>
  );
}
