import { aliasProblem, suggestAlias } from './card';

describe('alias', () => {
  it('propose un alias à partir d’un nom', () => {
    expect(suggestAlias('Awa Diop')).toBe('awa-diop');
    expect(suggestAlias('  Ndèye Fatou  Ndiaye ')).toBe('ndeye-fatou-ndiaye');
    expect(suggestAlias('Société Éco & Fils')).toBe('societe-eco-fils');
  });

  it('applique les règles du backend', () => {
    expect(aliasProblem('awa-diop')).toBeNull();
    expect(aliasProblem('ab')).toMatch(/au moins 3/);
    expect(aliasProblem('Awa_Diop')).toMatch(/minuscules/);
    expect(aliasProblem('-awa')).toMatch(/minuscules/);
    expect(aliasProblem('admin')).toBe('Cet alias est réservé.');
  });
});
