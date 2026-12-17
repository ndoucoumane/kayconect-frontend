import { lastDays, previousRange } from './dates';

describe('dates', () => {
  it('calcule les 30 derniers jours, aujourd’hui inclus', () => {
    expect(lastDays(30, new Date('2026-12-17T10:00:00Z'))).toEqual({
      from: '2026-11-18',
      to: '2026-12-17',
    });
  });

  it('calcule la période précédente de même durée', () => {
    expect(previousRange({ from: '2026-11-18', to: '2026-12-17' })).toEqual({
      from: '2026-10-19',
      to: '2026-11-17',
    });
  });
});
