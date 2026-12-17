import { ArrowDown, ArrowUp } from 'lucide-react';
import { Switch } from '@/components/ui/Switch';
import type { DesignSection } from '@/types/design';
import { moveSection, sectionLabels } from '../design-logic';

type SectionsManagerProps = {
  sections: DesignSection[];
  onChange: (sections: DesignSection[]) => void;
  disabled?: boolean;
};

/** Ordre et visibilité des sections de la carte publique (boutons accessibles au clavier). */
export function SectionsManager({ sections, onChange, disabled }: SectionsManagerProps) {
  return (
    <ol className="flex flex-col gap-2">
      {sections.map((section, index) => {
        const label = sectionLabels[section.type];
        return (
          <li
            key={section.type}
            className="flex items-center gap-2 rounded-xl border border-line bg-white py-2 pr-2 pl-3"
          >
            <span className="w-4 text-xs font-bold text-steel-600">{index + 1}</span>
            <Switch
              className="min-w-0 flex-1"
              label={label}
              checked={section.visible}
              disabled={disabled}
              onCheckedChange={(visible) =>
                onChange(
                  sections.map((item, position) =>
                    position === index ? { ...item, visible } : item,
                  ),
                )
              }
            />
            <span className="flex">
              <button
                type="button"
                aria-label={`Monter « ${label} »`}
                disabled={disabled || index === 0}
                onClick={() => onChange(moveSection(sections, index, -1))}
                className="rounded-md p-1.5 text-steel-600 focus-ring transition-colors hover:bg-mist hover:text-ink disabled:opacity-30"
              >
                <ArrowUp aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                aria-label={`Descendre « ${label} »`}
                disabled={disabled || index === sections.length - 1}
                onClick={() => onChange(moveSection(sections, index, 1))}
                className="rounded-md p-1.5 text-steel-600 focus-ring transition-colors hover:bg-mist hover:text-ink disabled:opacity-30"
              >
                <ArrowDown aria-hidden="true" className="size-4" />
              </button>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
