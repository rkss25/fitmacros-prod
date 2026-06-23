import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import EditableAvatar from './EditableAvatar';

afterEach(() => {
  cleanup();
});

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
    expect(screen.getByRole('heading', { name: 'Menu' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Avatars' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Camera' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Image' })).toBeInTheDocument();
  });

  it('saves selected profile photos directly without opening the removed focus utility', () => {
    const handleFileSelected = vi.fn();
    const file = new File(['avatar'], 'avatar.webp', { type: 'image/webp' });

    render(
      <EditableAvatar
        imageSrc=""
        fallbackGender=""
        onFileSelected={handleFileSelected}
        onAvatarSelected={vi.fn()}
        onRemovePhoto={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /edit profile picture/i }));
    fireEvent.change(screen.getByLabelText('Choose profile image'), {
      target: { files: [file] },
    });

    expect(handleFileSelected).toHaveBeenCalledWith(file, { x: 50, y: 50 });
    expect(screen.queryByText('Horizontal Focus')).not.toBeInTheDocument();
    expect(screen.queryByText('Vertical Focus')).not.toBeInTheDocument();
  });

});
