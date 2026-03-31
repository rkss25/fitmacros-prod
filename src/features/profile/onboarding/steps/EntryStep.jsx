import QuestionFrame from '../components/QuestionFrame';
import { entryItemStyle, entryListStyle } from '../styles';

export default function EntryStep() {
  return (
    <QuestionFrame title="Your system is ready" description="Your starting profile is now in place.">
      <div style={entryListStyle}>
        <div style={entryItemStyle}>Your baseline is saved.</div>
        <div style={entryItemStyle}>Your targets are aligned.</div>
        <div style={entryItemStyle}>Your onboarding report remains available in Profile later.</div>
      </div>
    </QuestionFrame>
  );
}
