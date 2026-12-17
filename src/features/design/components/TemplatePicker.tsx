import { Check, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';
import type { DesignConfig, DesignTemplate } from '@/types/design';

/** Vignette d'un modèle : fond, surface, couleur principale et typographie. */
function TemplateSwatch({ design }: { design: DesignConfig }) {
  const background =
    design.background.type === 'SOLID'
      ? design.background.color
      : `linear-gradient(${design.background.gradientAngle}deg, ${design.background.gradientFrom}, ${design.background.gradientTo})`;
  return (
    <span
      aria-hidden="true"
      className="flex h-20 items-end gap-2 rounded-lg p-2.5"
      style={{ background }}
    >
      <span
        className="flex flex-1 flex-col gap-1.5 rounded-md p-2"
        style={{ backgroundColor: design.colors.surface }}
      >
        <span
          className="h-1.5 w-2/3 rounded-full"
          style={{ backgroundColor: design.colors.text }}
        />
        <span
          className="h-1 w-1/2 rounded-full"
          style={{ backgroundColor: design.colors.mutedText }}
        />
        <span
          className="mt-0.5 h-2.5 w-full rounded-full"
          style={{ backgroundColor: design.colors.primary }}
        />
      </span>
    </span>
  );
}

type TemplatePickerProps = {
  templates: DesignTemplate[];
  value: string;
  onChange: (key: string) => void;
  disabled?: boolean;
};

/** Choix du modèle (groupe de boutons radio). Un modèle premium non inclus reste essayable. */
export function TemplatePicker({ templates, value, onChange, disabled }: TemplatePickerProps) {
  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className="sr-only">Modèle</legend>
      <div className="grid grid-cols-2 gap-3">
        {templates.map((template) => {
          const selected = template.key === value;
          const locked = template.accessible === false;
          return (
            <label
              key={template.key}
              className={cn(
                'relative flex cursor-pointer flex-col gap-2 rounded-xl border border-line bg-white p-2 transition-colors',
                'has-checked:border-brand-600 has-checked:ring-1 has-checked:ring-brand-600',
                'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600',
              )}
            >
              <input
                type="radio"
                name="modele"
                value={template.key}
                checked={selected}
                onChange={() => onChange(template.key)}
                className="sr-only"
              />
              <TemplateSwatch design={template.design} />
              <span className="flex items-center justify-between gap-2 px-1 pb-1">
                <span className="text-sm font-bold text-ink">{template.name}</span>
                {selected && <Check aria-hidden="true" className="size-4 text-brand-600" />}
              </span>
              <span className="flex flex-wrap gap-1 px-1 pb-1">
                {template.tier === 'PREMIUM' ? (
                  <Badge tone={locked ? 'warning' : 'brand'} className="gap-1">
                    {locked && <Lock aria-hidden="true" className="size-3" />}
                    Premium
                  </Badge>
                ) : (
                  <Badge>Gratuit</Badge>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
