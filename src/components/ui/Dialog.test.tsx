import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfirmDialog } from './ConfirmDialog';
import { Dialog } from './Dialog';

describe('Dialog', () => {
  it('s’ouvre avec un titre accessible et se ferme via le bouton Fermer', async () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Dialog open={false} onClose={onClose} title="Partager ma carte" />,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(<Dialog open onClose={onClose} title="Partager ma carte" />);
    expect(screen.getByRole('dialog', { name: 'Partager ma carte' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('ConfirmDialog', () => {
  it('confirme ou annule explicitement l’action', async () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        open
        onClose={onClose}
        onConfirm={onConfirm}
        title="Archiver cette carte ?"
        description="Elle ne sera plus accessible."
        confirmLabel="Archiver la carte"
        tone="danger"
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(onClose).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'Archiver la carte' }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('bloque les boutons et masque la fermeture pendant l’action', () => {
    render(
      <ConfirmDialog
        open
        pending
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Archiver cette carte ?"
        description="Elle ne sera plus accessible."
        confirmLabel="Archiver la carte"
      />,
    );
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Archiver la carte' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Fermer' })).not.toBeInTheDocument();
  });
});
