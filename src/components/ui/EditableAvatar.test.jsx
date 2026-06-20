import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import EditableAvatar from './EditableAvatar';

describe('EditableAvatar', () => {
  it('uses the shared profile image composer structure', () => {
    render(
      <EditableAvatar
        imageSrc=""
        fallbackGender=""
        onFileSelected={vi.fn()}
        onAvatarSelected={vi.fn()}
        onRemovePhoto={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /edit profile picture/i }));

    expect(screen.getByText('Set Profile Image')).toBeInTheDocument();
    expect(screen.getByText('Use an avatar, take a photo, or choose one from your device.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Menu' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Avatars' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Camera' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Image' })).toBeInTheDocument();
  });
});
