import { cn } from './cn';

describe('cn', () => {
  it('conserve une taille typographique KayConnect à côté d’une couleur', () => {
    expect(cn('text-eyebrow text-accent uppercase')).toBe('text-eyebrow text-accent uppercase');
    expect(cn('text-title-md text-fg')).toBe('text-title-md text-fg');
  });

  it('résout les conflits entre tailles et entre couleurs', () => {
    expect(cn('text-title-md', 'text-title-lg')).toBe('text-title-lg');
    expect(cn('text-fg', 'text-white')).toBe('text-white');
    expect(cn('px-4', 'px-6')).toBe('px-6');
  });
});
