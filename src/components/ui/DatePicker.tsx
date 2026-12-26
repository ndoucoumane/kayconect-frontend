import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { cn } from '@/lib/cn';
import { toLocalDay } from '@/lib/dates';
import { controlBase } from './form-control-styles';

type DatePickerProps = {
  /** AAAA-MM-JJ, ou AAAA-MM-JJTHH:mm avec `withTime` ; chaîne vide quand rien n'est choisi. */
  value: string;
  onChange: (value: string) => void;
  /** Ajoute le choix de l'heure (valeur au format d'un champ datetime-local). */
  withTime?: boolean;
  /** Bornes au même format que `value` (seule la date compte pour griser les jours). */
  min?: string;
  max?: string;
  placeholder?: string;
  /** Propose « Effacer » (champ facultatif). */
  clearable?: boolean;
  id?: string;
  name?: string;
  disabled?: boolean;
  /** Transmis par FormField ; l'obligation est indiquée par le libellé. */
  required?: boolean | undefined;
  'aria-describedby'?: string | undefined;
  /** Erreur de validation : bordure rouge (le message est relié par aria-describedby). */
  'aria-invalid'?: true | undefined;
  onBlur?: () => void;
};

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const monthTitle = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
const dayLabel = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full' });
const longDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' });
/** Hauteur réservée sous le champ avant d'ouvrir le calendrier vers le haut. */
const PANEL_SPACE = 420;

const parseDay = (value: string) => {
  const [y, m, d] = value.slice(0, 10).split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};
const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const addMonths = (date: Date, months: number) => {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
};

/** Les 42 jours (6 semaines, du lundi) affichés pour le mois de `month`. */
function monthGrid(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = addDays(first, -((first.getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

/**
 * Champ de date avec calendrier (et heure en option) : bouton qui affiche la date choisie,
 * panneau positionné sur le champ, navigation au clavier dans la grille (flèches, Page
 * précédente/suivante pour le mois, Début/Fin pour la semaine, Échap pour fermer).
 */
export function DatePicker({
  value,
  onChange,
  withTime = false,
  min,
  max,
  placeholder = 'Choisir une date',
  clearable = false,
  id,
  name,
  disabled,
  onBlur,
  ...aria
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [style, setStyle] = useState<CSSProperties>();
  const selected = parseDay(value);
  const [focused, setFocused] = useState(() => selected ?? new Date());
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  /** Le focus suit le jour actif à l'ouverture et au clavier, pas aux clics sur les flèches. */
  const moveFocus = useRef(false);
  const panelId = useId();
  const titleId = useId();

  const minDay = min ? min.slice(0, 10) : undefined;
  const maxDay = max ? max.slice(0, 10) : undefined;
  const time = withTime ? value.slice(11, 16) || '09:00' : '';
  const today = toLocalDay(new Date());
  const isDisabled = (day: string) =>
    (minDay !== undefined && day < minDay) || (maxDay !== undefined && day > maxDay);

  function place() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const upward = window.innerHeight - rect.bottom < PANEL_SPACE && rect.top > PANEL_SPACE;
    setStyle({
      position: 'fixed',
      left: Math.max(8, Math.min(rect.left, window.innerWidth - 296)),
      ...(upward ? { bottom: window.innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }),
    });
  }

  function openPanel() {
    setFocused(selected ?? new Date());
    moveFocus.current = true;
    place();
    setOpen(true);
  }

  function close(focusTrigger = true) {
    setOpen(false);
    onBlur?.();
    if (focusTrigger) triggerRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !triggerRef.current?.contains(target))
        close(false);
    };
    document.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- abonnement le temps de l'ouverture
  }, [open]);

  // Tabindex itinérant : le jour actif porte le focus.
  useLayoutEffect(() => {
    if (!open || !moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [open, focused]);

  function select(day: Date) {
    const iso = toLocalDay(day);
    if (isDisabled(iso)) return;
    if (withTime) {
      const next = `${iso}T${time}`;
      onChange(max && next > max ? max : next);
      setFocused(day);
    } else {
      onChange(iso);
      close();
    }
  }

  function onGridKeyDown(event: KeyboardEvent) {
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      PageUp: () => addMonths(focused, -1),
      PageDown: () => addMonths(focused, 1),
      Home: () => addDays(focused, -((focused.getDay() + 6) % 7)),
      End: () => addDays(focused, 6 - ((focused.getDay() + 6) % 7)),
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      moveFocus.current = true;
      setFocused(move());
    }
  }

  function onPanelKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      // Empêche aussi la fermeture d'une modale parente (<dialog>).
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  }

  const display = selected
    ? withTime && value.length >= 16
      ? `${longDate.format(selected)} à ${value.slice(11, 16).replace(':', ' h ')}`
      : longDate.format(selected)
    : '';
  const title = monthTitle.format(focused);

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        id={id}
        name={name}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-describedby={aria['aria-describedby']}
        data-invalid={aria['aria-invalid']}
        onClick={() => (open ? close() : openPanel())}
        className={cn(
          controlBase,
          'flex h-11 items-center gap-2.5 px-3.5 text-left data-invalid:border-danger-600',
          open && 'border-brand-600 ring-4 ring-brand-600/12',
        )}
      >
        <CalendarDays aria-hidden="true" className="size-[1.125rem] shrink-0 text-steel-400" />
        <span className={cn('truncate', !display && 'text-steel-400')}>
          {display || placeholder}
        </span>
      </button>

      {open && (
        // Échap ferme le calendrier sans fermer la modale parente.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          onKeyDown={onPanelKeyDown}
          style={style}
          className="z-50 w-72 rounded-2xl border border-line bg-white p-3 shadow-dialog"
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Mois précédent"
              onClick={() => setFocused(addMonths(focused, -1))}
              className="flex size-8 items-center justify-center rounded-lg text-steel-600 focus-ring transition-colors hover:bg-mist hover:text-ink"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <p id={titleId} aria-live="polite" className="text-sm font-bold text-ink capitalize">
              {title}
            </p>
            <button
              type="button"
              aria-label="Mois suivant"
              onClick={() => setFocused(addMonths(focused, 1))}
              className="flex size-8 items-center justify-center rounded-lg text-steel-600 focus-ring transition-colors hover:bg-mist hover:text-ink"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>

          <div
            role="grid"
            tabIndex={-1}
            aria-labelledby={titleId}
            ref={gridRef}
            onKeyDown={onGridKeyDown}
          >
            <div role="row" className="grid grid-cols-7">
              {WEEKDAYS.map((weekday) => (
                <span
                  key={weekday}
                  role="columnheader"
                  className="py-1.5 text-center text-xs font-semibold text-brand-600"
                >
                  {weekday}
                </span>
              ))}
            </div>
            {[0, 1, 2, 3, 4, 5].map((week) => (
              <div key={week} role="row" className="grid grid-cols-7 gap-y-0.5">
                {monthGrid(focused)
                  .slice(week * 7, week * 7 + 7)
                  .map((day) => {
                    const iso = toLocalDay(day);
                    const outside = day.getMonth() !== focused.getMonth();
                    const isSelected = selected !== null && iso === toLocalDay(selected);
                    const off = isDisabled(iso);
                    return (
                      <div key={iso} role="gridcell" aria-selected={isSelected}>
                        <button
                          type="button"
                          tabIndex={iso === toLocalDay(focused) ? 0 : -1}
                          disabled={off}
                          aria-label={dayLabel.format(day)}
                          aria-current={iso === today ? 'date' : undefined}
                          onClick={() => select(day)}
                          className={cn(
                            'mx-auto flex size-9 items-center justify-center rounded-lg text-sm tabular-nums transition-colors outline-none',
                            'focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1',
                            isSelected
                              ? 'bg-brand-600 font-semibold text-white hover:bg-brand-700'
                              : iso === today
                                ? 'font-semibold text-brand-700 ring-1 ring-brand-500 hover:bg-brand-50'
                                : outside
                                  ? 'text-steel-400 hover:bg-mist'
                                  : 'text-ink hover:bg-mist',
                            off && 'cursor-not-allowed opacity-35 hover:bg-transparent',
                          )}
                        >
                          {day.getDate()}
                        </button>
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
            {withTime ? (
              <>
                <label className="flex items-center gap-2 text-sm font-medium text-steel-600">
                  Heure
                  <input
                    type="time"
                    value={time}
                    disabled={!selected}
                    onChange={(event) => {
                      if (selected && event.target.value)
                        onChange(`${toLocalDay(selected)}T${event.target.value}`);
                    }}
                    className={cn(controlBase, 'h-9 w-32 px-2.5 text-sm')}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => close()}
                  className="ml-auto rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white focus-ring transition-colors hover:bg-brand-700"
                >
                  Valider
                </button>
              </>
            ) : (
              <>
                {!isDisabled(today) && (
                  <button
                    type="button"
                    onClick={() => select(new Date())}
                    className="rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-700 focus-ring transition-colors hover:bg-brand-50"
                  >
                    Aujourd’hui
                  </button>
                )}
                {clearable && value && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange('');
                      close();
                    }}
                    className="ml-auto rounded-lg px-2.5 py-1.5 text-sm font-medium text-steel-600 focus-ring transition-colors hover:bg-mist hover:text-ink"
                  >
                    Effacer
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
