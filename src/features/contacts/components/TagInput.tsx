import { X } from 'lucide-react';
import { useId, useState } from 'react';
import { controlBase } from '@/components/ui/form-control-styles';
import { cn } from '@/lib/cn';
import { MAX_CONTACT_TAGS, MAX_TAG_LENGTH } from '@/types/contact';

type TagInputProps = {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
  id?: string;
  describedBy?: string | undefined;
};

/** Saisie de tags : Entrée ou virgule pour ajouter, Retour arrière pour retirer le dernier. */
export function TagInput({ value, onChange, suggestions = [], id, describedBy }: TagInputProps) {
  const [draft, setDraft] = useState('');
  const listId = useId();
  const full = value.length >= MAX_CONTACT_TAGS;

  function add(raw: string) {
    const tag = raw.trim().replace(/,$/, '').slice(0, MAX_TAG_LENGTH);
    if (tag && !value.some((item) => item.toLowerCase() === tag.toLowerCase()) && !full)
      onChange([...value, tag]);
    setDraft('');
  }

  return (
    <div
      className={cn(
        controlBase,
        'flex min-h-11 flex-wrap items-center gap-1.5 px-2 py-1.5 focus-within:border-brand-600 focus-within:ring-4 focus-within:ring-brand-600/12',
      )}
    >
      {value.map((tag) => (
        <span
          key={tag}
          className="flex items-center gap-1 rounded-full bg-brand-50 py-0.5 pr-1 pl-2.5 text-xs font-semibold text-brand-700"
        >
          {tag}
          <button
            type="button"
            aria-label={`Retirer le tag « ${tag} »`}
            onClick={() => onChange(value.filter((item) => item !== tag))}
            className="rounded-full p-0.5 focus-ring hover:bg-brand-100"
          >
            <X aria-hidden="true" className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        list={listId}
        disabled={full}
        aria-describedby={describedBy}
        placeholder={
          full
            ? `${MAX_CONTACT_TAGS} tags maximum`
            : value.length === 0
              ? 'Salon PME, Client clé…'
              : ''
        }
        onChange={(event) => {
          const next = event.target.value;
          if (next.endsWith(',')) add(next);
          else setDraft(next);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            add(draft);
          }
          if (event.key === 'Backspace' && !draft && value.length > 0) onChange(value.slice(0, -1));
        }}
        onBlur={() => draft && add(draft)}
        className="h-7 min-w-[8rem] flex-1 bg-transparent px-1 text-[0.9375rem] outline-none"
      />
      <datalist id={listId}>
        {suggestions
          .filter((tag) => !value.includes(tag))
          .map((tag) => (
            <option key={tag} value={tag} />
          ))}
      </datalist>
    </div>
  );
}
