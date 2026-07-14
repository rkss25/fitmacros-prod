import { describe, expect, it, vi } from 'vitest';

import { normalizeAdminClaims, resolveAdminClaimsForUser } from './adminClaims';

describe('admin claims', () => {
  it('normalizes missing claims as non-admin', () => {
    expect(normalizeAdminClaims()).toEqual({
      admin: false,
      adminRole: '',
      adminScopes: {},
    });
  });

  it('normalizes owner admin claims and scopes', () => {
    expect(
      normalizeAdminClaims({
        admin: true,
        adminRole: 'owner',
        adminScopes: {
          usersRead: 1,
          maintenanceRun: 0,
          '': true,
        },
      })
    ).toEqual({
      admin: true,
      adminRole: 'owner',
      adminScopes: {
        usersRead: true,
        maintenanceRun: false,
      },
    });
  });

  it('falls back to owner role for admin claims without a role', () => {
    expect(normalizeAdminClaims({ admin: true })).toMatchObject({
      admin: true,
      adminRole: 'owner',
    });
  });

  it('reads Firebase token result claims from the current user', async () => {
    const getIdTokenResult = vi.fn(async () => ({
      claims: {
        admin: true,
        adminRole: 'owner',
      },
    }));

    await expect(resolveAdminClaimsForUser({ getIdTokenResult }, { forceRefresh: true })).resolves.toEqual({
      admin: true,
      adminRole: 'owner',
      adminScopes: {},
    });
    expect(getIdTokenResult).toHaveBeenCalledWith(true);
  });
});
