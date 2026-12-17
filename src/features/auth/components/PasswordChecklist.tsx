import { CircleCheck } from 'lucide-react';
import { cn } from '@/lib/cn';
import { checkPassword } from '@/schemas/auth';

/** Critères du mot de passe, mis à jour pendant la saisie. */
export function PasswordChecklist({
  password,
  email,
  id,
}: {
  password: string;
  email?: string;
  id?: string;
}) {
  const checks = checkPassword(password, email);
  return (
    <ul
      id={id}
      className="grid gap-1.5 text-sm sm:grid-cols-2"
      aria-label="Critères du mot de passe"
    >
      {checks.map((check) => (
        <li
          key={check.id}
          className={cn(
            'flex items-center gap-2 transition-colors duration-200',
            check.ok ? 'text-success-700' : 'text-fg-muted',
          )}
        >
          {/* Même coche pour chaque critère : grise tant qu'il n'est pas respecté, verte ensuite. */}
          <CircleCheck
            aria-hidden="true"
            className={cn(
              'size-[1.125rem] shrink-0 transition-colors duration-200',
              check.ok ? 'text-success-600' : 'text-steel-400',
            )}
            strokeWidth={2}
          />
          <span>
            {check.label}
            <span className="sr-only">{check.ok ? ' : respecté' : ' : non respecté'}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
