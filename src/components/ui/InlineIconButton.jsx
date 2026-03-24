import IconButton from './IconButton';

export default function InlineIconButton(props) {
  return <IconButton {...props} variant={props.variant || 'plain'} />;
}

// FILE: /src/components/ui/InlineIconButton.jsx