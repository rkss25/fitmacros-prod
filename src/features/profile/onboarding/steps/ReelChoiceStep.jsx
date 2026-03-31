import QuestionFrame from '../components/QuestionFrame';
import CenteredReel from '../components/CenteredReel';

export default function ReelChoiceStep({ title, helper, fieldKey, options, infoForm, updateInfoField }) {
  return (
    <QuestionFrame title={title} description={helper}>
      <CenteredReel
        options={options}
        value={infoForm[fieldKey]}
        onChange={(value) => updateInfoField(fieldKey, value)}
      />
    </QuestionFrame>
  );
}
