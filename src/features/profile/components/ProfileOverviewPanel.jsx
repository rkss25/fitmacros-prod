import EditableAvatar from '../../../components/ui/EditableAvatar';
import IconButton from '../../../components/ui/IconButton';
import MiniStatCard from '../../../components/ui/MiniStatCard';
import SummaryFieldSection from '../../../components/ui/SummaryFieldSection';
import { appIcons } from '../../../components/ui/appIcons';
import styles from './ProfileOverviewPanel.module.css';

export default function ProfileOverviewPanel({
  displayName = '',
  goalSummary = '',
  photoSrc = '',
  photoFocus = null,
  gender = '',
  miniStats = [],
  profileFields = [],
  targetFields = [],
  photoUploading = false,
  isBusy = false,
  onEditWorkspace,
  onPhotoFileSelected,
  onAvatarSelected,
  onRemovePhoto,
  onBeforePhotoAction,
}) {
  const resolvedName = displayName || 'Your profile';

  return (
    <div className={styles.profileView}>
      <section className={styles.hero} aria-label="Profile summary">
        {onEditWorkspace ? (
          <IconButton
            icon={appIcons.actions.editLine}
            onClick={onEditWorkspace}
            disabled={isBusy}
            title="Edit profile and targets"
            aria-label="Edit profile and targets"
            size={16}
            strokeWidth={2.15}
            variant="round"
            surface="subtle"
            highlight="hover"
            className={styles.heroEditButton}
          />
        ) : null}

        <EditableAvatar
          imageSrc={photoSrc}
          fallbackGender={gender}
          uploading={photoUploading}
          disabled={photoUploading}
          onFileSelected={onPhotoFileSelected}
          onAvatarSelected={onAvatarSelected}
          onRemovePhoto={onRemovePhoto}
          onBeforePhotoAction={onBeforePhotoAction}
          imageFocus={photoFocus}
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
        description="Personal details used for recommendations."
        fields={profileFields}
        defaultExpanded={false}
      />

      <SummaryFieldSection
        icon={appIcons.profile.target}
        title="Targets"
        description="Daily numbers your logs compare against."
        fields={targetFields}
        defaultExpanded={false}
      />
    </div>
  );
}
