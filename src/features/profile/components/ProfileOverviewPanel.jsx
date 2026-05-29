import EditableAvatar from '../../../components/ui/EditableAvatar';
import MiniStatCard from '../../../components/ui/MiniStatCard';
import SummaryFieldSection from '../../../components/ui/SummaryFieldSection';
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
  onEditTargets,
  onPhotoFileSelected,
}) {
  const resolvedName = displayName || 'Your profile';
  const editProfileAction = onEditProfile
    ? [{ key: 'edit-profile', icon: appIcons.actions.editLine, title: 'Edit profile', onClick: onEditProfile }]
    : [];
  const editTargetAction = onEditTargets
    ? [{ key: 'edit-targets', icon: appIcons.actions.editLine, title: 'Edit targets', onClick: onEditTargets }]
    : [];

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
              label={item.label}
              value={item.value}
              valueFirst
              className={styles.miniStatCard}
            />
          ))}
        </div>
      </section>

      <SummaryFieldSection
        icon={appIcons.profile.current}
        title="Profile"
        description="Personal details used for your recommendations."
        fields={profileFields}
        headerActions={editProfileAction}
      />

      <SummaryFieldSection
        icon={appIcons.profile.target}
        title="Targets"
        description="Daily numbers your logs compare against."
        fields={targetFields}
        headerActions={editTargetAction}
      />
    </div>
  );
}
