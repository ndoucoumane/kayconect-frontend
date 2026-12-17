import { demoCardAnalytics } from '@/mocks/demo-data';
import { aggregateAnalytics, relativeChange } from './aggregate';

describe('aggregateAnalytics', () => {
  it('additionne les totaux et les séries jour par jour', () => {
    const a = demoCardAnalytics('demo-card-main', '2026-12-01', '2026-12-07');
    const b = demoCardAnalytics('demo-card-nfc', '2026-12-01', '2026-12-07');
    const result = aggregateAnalytics([a, b]);

    expect(result.totals.views).toBe(a.totals.views + b.totals.views);
    expect(result.series).toHaveLength(7);
    expect(result.series[0]?.totals.scans).toBe(
      (a.series[0]?.totals.scans ?? 0) + (b.series[0]?.totals.scans ?? 0),
    );
    expect(result.series.map((point) => point.period)).toEqual(
      [...result.series.map((p) => p.period)].sort(),
    );
  });

  it('renvoie des totaux nuls sans données', () => {
    expect(aggregateAnalytics([]).totals.views).toBe(0);
  });
});

describe('relativeChange', () => {
  it('calcule une évolution relative', () => {
    expect(relativeChange(120, 100)).toBeCloseTo(0.2);
    expect(relativeChange(80, 100)).toBeCloseTo(-0.2);
  });

  it('ne produit pas de pourcentage trompeur sans période de comparaison', () => {
    expect(relativeChange(50, 0)).toBeNull();
  });
});
