import { cn } from '@/lib/cn';

/** Compteur « 120 / 2 000 » sous un champ limité. */
export function CharacterCount({ value, max, id }: { value: string; max: number; id?: string }) {
  const near = value.length > max * 0.9;
  return (
    <p
      id={id}
      className={cn(
        'text-right text-xs',
        near ? 'font-semibold text-warning-700' : 'text-steel-600',
      )}
    >
      {value.length.toLocaleString('fr-FR')} / {max.toLocaleString('fr-FR')}
    </p>
  );
}
