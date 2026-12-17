import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { SegmentedControl } from './SegmentedControl';
import { Switch } from './Switch';

function SwitchHarness() {
  const [checked, setChecked] = useState(false);
  return <Switch checked={checked} onCheckedChange={setChecked} label="Réseaux sociaux" />;
}

function SegmentedHarness() {
  const [value, setValue] = useState<'a' | 'b'>('a');
  return (
    <SegmentedControl
      label="Modèle de carte"
      value={value}
      onChange={setValue}
      options={[
        { value: 'a', label: 'Essentiel' },
        { value: 'b', label: 'Éditorial' },
      ]}
    />
  );
}

describe('Switch', () => {
  it('bascule son état au clic', async () => {
    render(<SwitchHarness />);
    const toggle = screen.getByRole('switch', { name: 'Réseaux sociaux' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });
});

describe('SegmentedControl', () => {
  it('expose un groupe de boutons radio nommé et change de valeur', async () => {
    render(<SegmentedHarness />);
    expect(screen.getByRole('group', { name: 'Modèle de carte' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Essentiel' })).toBeChecked();
    await userEvent.click(screen.getByText('Éditorial'));
    expect(screen.getByRole('radio', { name: 'Éditorial' })).toBeChecked();
  });
});
