import {
  actionRailLeftStyle,
  actionRailRightStyle,
  actionRailStyle,
  actionSpacerStyle,
  ambientGlowStyle,
  brandCopyStyle,
  brandEyebrowStyle,
  frameBodyStyle,
  frameWrapStyle,
  ghostBackButtonStyle,
  headerStripStyle,
  progressFillStyle,
  progressTrackStyle,
  progressWrapStyle,
  shellStyle,
  stageStyle,
} from '../styles';
import Button from '../../../../components/ui/Button';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function OnboardingLayout({
  activeStep,
  currentStepIndex,
  totalSteps,
  isBusy,
  onBack,
  onNext,
  onFinish,
  children,
}) {
  const progress = totalSteps ? (Math.min(currentStepIndex + 1, totalSteps) / totalSteps) * 100 : 0;

  return (
    <div style={shellStyle}>
      <div style={ambientGlowStyle} />
      <div style={frameWrapStyle}>
        <div style={headerStripStyle}>
          <div style={brandCopyStyle}>
            <div style={brandEyebrowStyle}>fitmacros</div>
          </div>

          {activeStep ? (
            <div style={progressWrapStyle} aria-hidden="true">
              <div style={progressTrackStyle}>
                <div style={{ ...progressFillStyle, width: `${progress}%` }} />
              </div>
            </div>
          ) : null}
        </div>

        <div style={stageStyle}>
          <div style={frameBodyStyle}>{children}</div>

          <div style={actionRailStyle}>
            <div style={actionRailLeftStyle}>
              {currentStepIndex > 0 ? (
                <Button variant="ghost" onClick={onBack} disabled={isBusy} style={ghostBackButtonStyle}>
                  <ArrowLeft size={14} strokeWidth={2.1} />
                  Back
                </Button>
              ) : (
                <span style={actionSpacerStyle} />
              )}
            </div>

            <div style={actionRailRightStyle}>
              {activeStep?.key === 'entry' ? (
                <Button variant="secondary" onClick={onFinish} disabled={isBusy}>
                  Enter fitmacros
                  <ArrowRight size={14} strokeWidth={2.1} />
                </Button>
              ) : (
                <Button variant="secondary" onClick={onNext} disabled={isBusy}>
                  Continue
                  <ArrowRight size={14} strokeWidth={2.1} />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
