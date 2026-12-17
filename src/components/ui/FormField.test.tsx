import { render, screen } from '@testing-library/react';
import { FormField } from './FormField';
import { Input } from './Input';

describe('FormField', () => {
  it('relie le libellé et l’aide au champ', () => {
    render(
      <FormField label="Prénom" hint="Tel qu’il apparaîtra sur votre carte.">
        {(field) => <Input {...field} />}
      </FormField>,
    );
    const input = screen.getByLabelText('Prénom');
    expect(input).toHaveAccessibleDescription('Tel qu’il apparaîtra sur votre carte.');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('remplace l’aide par l’erreur et marque le champ invalide', () => {
    render(
      <FormField label="Adresse email" hint="Aide" error="Adresse email invalide." required>
        {(field) => <Input {...field} />}
      </FormField>,
    );
    const input = screen.getByLabelText(/Adresse email/);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription('Adresse email invalide.');
    expect(screen.queryByText('Aide')).not.toBeInTheDocument();
  });
});
