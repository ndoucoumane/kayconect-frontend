import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/cn';

export type MenuItem = {
  label: string;
  icon?: ReactNode;
  tone?: 'default' | 'danger';
} & ({ to: string; onSelect?: never } | { onSelect: () => void; to?: never });

type DropdownMenuProps = {
  /** Contenu du bouton déclencheur. */
  trigger: ReactNode;
  /** Nom accessible du bouton déclencheur. */
  label: string;
  items: MenuItem[];
  /** En-tête non interactif (ex. nom et email de l'utilisateur). */
  header?: ReactNode;
  align?: 'start' | 'end';
  /** Côté d'ouverture : au-dessus du bouton quand il est en bas d'un bloc. */
  side?: 'bottom' | 'top';
  /**
   * Positionnement fixe, calé sur le bouton : le menu échappe aux conteneurs défilants
   * (tableaux) et s'ouvre au-dessus quand la place manque en bas.
   */
  fixed?: boolean;
  triggerClassName?: string;
};

/** Hauteur réservée sous le bouton avant d'ouvrir le menu fixe vers le haut. */
const FIXED_MENU_SPACE = 280;

/**
 * Menu déroulant accessible (motif ARIA « menu button ») :
 * flèches, Début/Fin, Échap (rend le focus au bouton), Tab et clic extérieur ferment le menu.
 */
export function DropdownMenu({
  trigger,
  label,
  items,
  header,
  align = 'end',
  side = 'bottom',
  fixed = false,
  triggerClassName,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [fixedStyle, setFixedStyle] = useState<CSSProperties>();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const menuItems = () => [
    ...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
  ];

  useEffect(() => {
    if (!open) return;
    menuItems()[0]?.focus();
    const close = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target))
        setOpen(false);
    };
    const dismiss = () => setOpen(false);
    document.addEventListener('pointerdown', close);
    if (fixed) {
      window.addEventListener('scroll', dismiss, true);
      window.addEventListener('resize', dismiss);
    }
    return () => {
      document.removeEventListener('pointerdown', close);
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
    };
  }, [open, fixed]);

  function toggle() {
    if (!open && fixed && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const upward = window.innerHeight - rect.bottom < FIXED_MENU_SPACE;
      setFixedStyle({
        position: 'fixed',
        ...(upward ? { bottom: window.innerHeight - rect.top + 8 } : { top: rect.bottom + 8 }),
        ...(align === 'end' ? { right: window.innerWidth - rect.right } : { left: rect.left }),
      });
    }
    setOpen((current) => !current);
  }

  function closeAndFocusTrigger() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onMenuKeyDown(event: KeyboardEvent) {
    const list = menuItems();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const focusAt = (next: number) => list[(next + list.length) % list.length]?.focus();
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusAt(index + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusAt(index - 1);
        break;
      case 'Home':
        event.preventDefault();
        focusAt(0);
        break;
      case 'End':
        event.preventDefault();
        focusAt(list.length - 1);
        break;
      case 'Escape':
        event.preventDefault();
        closeAndFocusTrigger();
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  }

  const itemClass = (tone: MenuItem['tone']) =>
    cn(
      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors outline-none [&_svg]:size-4 [&_svg]:shrink-0',
      tone === 'danger'
        ? 'text-danger-700 hover:bg-danger-50 focus-visible:bg-danger-50'
        : 'text-ink hover:bg-mist focus-visible:bg-mist',
    );

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault();
            toggle();
          }
        }}
        className={cn('focus-ring', triggerClassName)}
      >
        {trigger}
      </button>
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          tabIndex={-1}
          aria-label={label}
          onKeyDown={onMenuKeyDown}
          style={fixed ? fixedStyle : undefined}
          className={cn(
            'z-50 w-64 rounded-xl border border-line bg-white p-1.5 shadow-dialog',
            !fixed && [
              'absolute',
              side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
              align === 'end' ? 'right-0' : 'left-0',
            ],
          )}
        >
          {header && <div className="mb-1.5 border-b border-line px-3 pt-2 pb-3">{header}</div>}
          {items.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                role="menuitem"
                tabIndex={-1}
                onClick={() => setOpen(false)}
                className={itemClass(item.tone)}
              >
                {item.icon}
                {item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  setOpen(false);
                  item.onSelect?.();
                }}
                className={itemClass(item.tone)}
              >
                {item.icon}
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
