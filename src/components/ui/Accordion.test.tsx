import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Accordion } from './Accordion';

const items = [
  { id: 'a', title: 'Question A', content: 'Réponse A' },
  { id: 'b', title: 'Question B', content: 'Réponse B' },
];

describe('Accordion', () => {
  it('ouvre un seul panneau à la fois par défaut', async () => {
    render(<Accordion items={items} />);
    const a = screen.getByRole('button', { name: 'Question A' });
    const b = screen.getByRole('button', { name: 'Question B' });
    expect(a).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(a);
    expect(a).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region', { name: 'Question A' })).toHaveTextContent('Réponse A');

    await userEvent.click(b);
    expect(a).toHaveAttribute('aria-expanded', 'false');
    expect(b).toHaveAttribute('aria-expanded', 'true');
  });

  it('referme le panneau ouvert lors d’un second clic', async () => {
    render(<Accordion items={items} />);
    const a = screen.getByRole('button', { name: 'Question A' });
    await userEvent.click(a);
    await userEvent.click(a);
    expect(a).toHaveAttribute('aria-expanded', 'false');
  });
});
