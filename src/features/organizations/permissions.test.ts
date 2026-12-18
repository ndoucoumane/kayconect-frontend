import { assignableRoles, can } from './permissions';

describe('permissions d’organisation (copie de la matrice du backend)', () => {
  it('réserve l’abonnement et les propriétaires au propriétaire', () => {
    expect(can('ORGANIZATION_OWNER', 'BILLING_MANAGE')).toBe(true);
    expect(can('ORGANIZATION_ADMIN', 'BILLING_MANAGE')).toBe(false);
    expect(can('ORGANIZATION_ADMIN', 'MEMBER_MANAGE_OWNERS')).toBe(false);
    expect(assignableRoles('ORGANIZATION_ADMIN')).not.toContain('ORGANIZATION_OWNER');
    expect(assignableRoles('ORGANIZATION_OWNER')).toContain('ORGANIZATION_OWNER');
  });

  it('limite le responsable, le collaborateur et l’observateur', () => {
    expect(can('MANAGER', 'TEAM_MANAGE')).toBe(true);
    expect(can('MANAGER', 'ORGANIZATION_CARDS_MANAGE')).toBe(false);
    expect(can('MEMBER', 'MEMBER_READ')).toBe(true);
    expect(can('MEMBER', 'ANALYTICS_READ')).toBe(false);
    expect(can('VIEWER', 'MEMBER_READ')).toBe(false);
    expect(can(undefined, 'ORGANIZATION_READ')).toBe(false);
  });
});
