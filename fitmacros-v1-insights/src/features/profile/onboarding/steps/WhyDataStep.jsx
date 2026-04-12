import QuestionFrame from '../components/QuestionFrame';
import { InfoChip } from '../components/StatBlocks';
import { storyGridStyle } from '../styles';

export default function WhyDataStep() {
  return (
    <QuestionFrame title="Why these questions matter">
      <div style={storyGridStyle}>
        <InfoChip body="Personalize your targets." />
        <InfoChip body="Track progress more accurately." />
        <InfoChip body="Reduce guesswork later." />
      </div>
    </QuestionFrame>
  );
}
