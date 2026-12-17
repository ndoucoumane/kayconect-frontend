import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  /** Empêche la fermeture par Échap ou clic extérieur (ex. pendant une sauvegarde). */
  dismissible?: boolean;
};

const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' };

/**
 * Modale basée sur l'élément natif <dialog> : piège de focus, touche Échap,
 * restitution du focus et couche supérieure fournis par le navigateur.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  dismissible = true,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    // Le clic sur le fond complète la touche Échap, gérée nativement par <dialog> via onCancel.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      data-scroll-lock
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        // Échap : on laisse le parent piloter l'état `open`.
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(event) => {
        // Un clic sur le fond (hors du panneau) ferme la modale.
        if (dismissible && event.target === event.currentTarget) onClose();
      }}
      className={cn(
        'm-auto w-[calc(100%-2rem)] rounded-2xl bg-white p-0 text-ink shadow-dialog backdrop:bg-night/45 backdrop:backdrop-blur-[2px]',
        'opacity-0 transition-[opacity,transform,display,overlay] transition-discrete duration-200 open:opacity-100 starting:open:translate-y-2 starting:open:opacity-0',
        sizes[size],
      )}
    >
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 id={titleId} className="text-title-md text-ink">
              {title}
            </h2>
            {description && (
              <div id={descriptionId} className="text-steel-600">
                {description}
              </div>
            )}
          </div>
          {dismissible && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="-mt-1 -mr-2 rounded-lg p-2 text-steel-600 focus-ring transition-colors hover:bg-mist hover:text-ink"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          )}
        </header>
        {children}
        {footer && (
          <footer className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}
