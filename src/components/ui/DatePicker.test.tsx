import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { DatePicker } from './DatePicker';

function Field(props: { initial?: string; max?: string; withTime?: boolean }) {
  const [value, setValue] = useState(props.initial ?? '');
  return (
    <>
      <DatePicker
        id="date"
        value={value}
        onChange={setValue}
        withTime={props.withTime ?? false}
        {...(props.max ? { max: props.max } : {})}
        clearable
      />
      <output>{value}</output>
    </>
  );
}

describe('DatePicker', () => {
  it('choisit un jour à la souris puis au clavier', async () => {
    render(<Field initial="2026-12-10" />);
    const trigger = screen.getByRole('button', { name: /10 décembre 2026/ });
    await userEvent.click(trigger);
    expect(screen.getByRole('dialog', { name: 'décembre 2026' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'jeudi 10 décembre 2026' })).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'mardi 15 décembre 2026' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('2026-12-15', { selector: 'output' })).toBeInTheDocument();

    await userEvent.click(trigger);
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{Enter}');
    expect(screen.getByText('2026-12-23', { selector: 'output' })).toBeInTheDocument();

    await userEvent.click(trigger);
    await userEvent.keyboard('{PageDown}');
    expect(screen.getByRole('dialog', { name: 'janvier 2027' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('grise les jours après le maximum et garde l’heure', async () => {
    render(<Field initial="2026-12-10T14:30" max="2026-12-20T23:59" withTime />);
    await userEvent.click(screen.getByRole('button', { name: /10 décembre 2026 à 14 h 30/ }));
    expect(screen.getByRole('button', { name: 'lundi 21 décembre 2026' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'vendredi 18 décembre 2026' }));
    expect(screen.getByText('2026-12-18T14:30', { selector: 'output' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Valider' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
