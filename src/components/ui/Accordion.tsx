import { Plus } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type AccordionItem = {
  id: string;
  title: string;
  content: ReactNode;
};

type AccordionProps = {
  items: ReadonlyArray<AccordionItem>;
  /** Autorise plusieurs panneaux ouverts simultanément. */
  multiple?: boolean;
  /** Titre de chaque question : h3 par défaut, sous un titre de section h2. */
  headingLevel?: 'h3' | 'h4';
  className?: string;
};

/** Accordéon minimaliste (questions fréquentes) : filets fins, signe « + » qui pivote en « × ». */
export function Accordion({
  items,
  multiple = false,
  headingLevel = 'h3',
  className,
}: AccordionProps) {
  const baseId = useId();
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());
  const Heading = headingLevel;

  function toggle(id: string) {
    setOpenIds((current) => {
      const next = new Set(multiple ? current : []);
      if (current.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className={cn('border-t border-border', className)}>
      {items.map((item) => {
        const isOpen = openIds.has(item.id);
        const buttonId = `${baseId}-${item.id}-trigger`;
        const panelId = `${baseId}-${item.id}-panel`;
        return (
          <div key={item.id} className="border-b border-border">
            <Heading className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-6 rounded-sm py-6 text-left text-[1.0625rem] font-bold tracking-[-0.01em] text-fg focus-ring transition-colors hover:text-accent"
              >
                {item.title}
                <Plus
                  aria-hidden="true"
                  className={cn(
                    'size-5 shrink-0 text-accent transition-transform duration-300',
                    isOpen && 'rotate-45',
                  )}
                />
              </button>
            </Heading>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!isOpen}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-out-soft',
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="overflow-hidden">
                <div className="max-w-3xl pr-10 pb-6 leading-relaxed text-fg-muted">
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
