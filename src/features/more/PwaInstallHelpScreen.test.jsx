import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import PwaInstallHelpScreen from './PwaInstallHelpScreen';

describe('PwaInstallHelpScreen', () => {
  it('uses the public document language for the stable Install App page without a contextual back action', () => {
    render(<PwaInstallHelpScreen action={<button type="button">Back</button>} />);

    expect(screen.getByRole('heading', { name: 'Install App', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Install fitmacros from your browser today. Native App Store and Google Play versions are coming soon.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Install from your browser' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'App Store' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Google Play' })).toBeInTheDocument();
    expect(screen.getByText('The native iOS App Store version is coming soon. Use the browser install option for now.')).toBeInTheDocument();
    expect(screen.getByText('The native Android Google Play version is coming soon. Use the browser install option for now.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
  });
});
