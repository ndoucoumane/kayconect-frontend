import { useQuery } from '@tanstack/react-query';
import { BellRing, Check } from 'lucide-react';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { routes } from '@/constants/routes';
import { dueRemindersQuery, useCompleteReminder } from '@/features/contacts/queries';
import { formatDateTime } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';

const MAX_SHOWN = 5;

/** Rappels arrivés à échéance : n'apparaît que s'il y en a. */
export function DueReminders() {
  const due = useQuery(dueRemindersQuery());
  const complete = useCompleteReminder();
  const reminders = due.data ?? [];
  if (reminders.length === 0) return null;

  return (
    <section
      aria-labelledby="rappels-titre"
      className="rounded-2xl border border-line bg-white p-5 sm:p-6"
    >
      <div className="flex items-center gap-2">
        <BellRing aria-hidden="true" className="size-5 text-brand-600" />
        <h2 id="rappels-titre" className="text-title-sm text-ink">
          Rappels à traiter
        </h2>
        <span className="text-sm font-semibold text-steel-600">({reminders.length})</span>
      </div>
      {complete.error && (
        <Alert tone="danger" className="mt-4">
          {toApiError(complete.error).message}
        </Alert>
      )}
      <ul className="mt-4 flex flex-col gap-2">
        {reminders.slice(0, MAX_SHOWN).map((item) => (
          <li key={item.id} className="flex items-center gap-3 rounded-xl border border-line p-3">
            <div className="min-w-0 flex-1">
              <Link
                to={`${routes.appContacts}/${encodeURIComponent(item.contactId)}`}
                className="block truncate rounded-sm font-semibold text-ink focus-ring hover:text-brand-700"
              >
                {item.title}
              </Link>
              <p className="text-sm font-semibold text-danger-700">
                Échéance : {formatDateTime(item.dueAt)}
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              loading={complete.isPending && complete.variables === item.id}
              onClick={() => complete.mutate(item.id)}
            >
              <Check aria-hidden="true" />
              Fait
            </Button>
          </li>
        ))}
      </ul>
      {reminders.length > MAX_SHOWN && (
        <p className="mt-3 text-sm text-steel-600">
          Et {reminders.length - MAX_SHOWN} autre{reminders.length - MAX_SHOWN > 1 ? 's' : ''},
          visibles dans la fiche de chaque contact.
        </p>
      )}
    </section>
  );
}
