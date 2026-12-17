import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LineChart } from './LineChart';

describe('LineChart', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 600,
      height: 260,
      top: 0,
      left: 0,
      right: 600,
      bottom: 260,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it('expose un résumé et une légende, et affiche les valeurs au clavier', async () => {
    render(
      <LineChart
        series={[
          { name: 'Visites', color: '#2445D8', values: [3, 8, 5] },
          { name: 'Scans', color: '#EB6834', values: [1, 2, 4] },
        ]}
        labels={['1 déc.', '2 déc.', '3 déc.']}
        formatValue={String}
        summary="Visites et scans sur trois jours."
      />,
    );
    const chart = screen.getByRole('img', { name: 'Visites et scans sur trois jours.' });
    expect(screen.getByRole('list', { name: 'Légende' })).toHaveTextContent('VisitesScans');
    // Maximum 8 → axe de 0 à 10 gradué de 2 en 2 : aucune graduation décimale.
    const ticks = [...chart.querySelectorAll('text')].map((node) => node.textContent);
    expect(ticks).toEqual(expect.arrayContaining(['0', '2', '4', '6', '8', '10']));
    const numeric = ticks.filter((tick) => /^[\d.,]+$/.test(tick ?? ''));
    expect(numeric.some((tick) => /[.,]/.test(tick ?? ''))).toBe(false);

    chart.focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    const tooltip = screen.getByText('2 déc.', { selector: 'p' }).parentElement!;
    expect(within(tooltip).getByText('8')).toBeInTheDocument();
    expect(within(tooltip).getByText('2')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('2 déc.', { selector: 'p' })).not.toBeInTheDocument();
  });
});
