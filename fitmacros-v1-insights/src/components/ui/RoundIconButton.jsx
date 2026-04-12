import IconButton from './IconButton';

export default function RoundIconButton(props) {
  return <IconButton {...props} variant={props.variant || 'plain'} />;
}

// FILE: /src/components/ui/RoundIconButton.jsx