import {
  questionContentStyle,
  questionCopyStyle,
  questionDescriptionStyle,
  questionFrameStyle,
  questionTitleStyle,
} from '../styles';

export default function QuestionFrame({ eyebrow, title, description, children }) {
  return (
    <div style={questionFrameStyle}>
      <div style={questionCopyStyle}>
        <div style={questionTitleStyle}>{title}</div>
        {description ? <div style={questionDescriptionStyle}>{description}</div> : null}
      </div>
      <div style={questionContentStyle}>{children}</div>
    </div>
  );
}
