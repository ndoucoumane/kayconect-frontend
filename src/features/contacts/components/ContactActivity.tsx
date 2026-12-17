import {
  BellRing,
  CalendarClock,
  Check,
  MessageSquareText,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { cn } from '@/lib/cn';
import { toApiError } from '@/services/api/api-error';
import type { ContactDetail, InteractionType } from '@/types/contact';
import { interactionLabels } from '../contact-labels';
import { useContactActivity } from '../queries';

const dateTime = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

/** Valeur « maintenant » pour un champ datetime-local (heure locale). */
function localNow(offsetDays = 0) {
  const date = new Date(Date.now() + offsetDays * 86_400_000);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function Panel({
  id,
  title,
  icon,
  children,
}: {
  id: string;
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6"
    >
      <h2 id={id} className="flex items-center gap-2 text-title-sm text-ink">
        <span className="text-brand-600 [&_svg]:size-5">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Notes, historique des échanges et rappels d'un contact. */
export function ContactActivity({ detail }: { detail: ContactDetail }) {
  const contactId = detail.contact.id;
  const activity = useContactActivity(contactId);
  const [note, setNote] = useState('');
  const [interaction, setInteraction] = useState<{
    type: InteractionType;
    occurredAt: string;
    summary: string;
  }>({
    type: 'CALL',
    occurredAt: localNow(),
    summary: '',
  });
  const [reminder, setReminder] = useState({ title: '', dueAt: localNow(3) });
  const [error, setError] = useState<string | null>(null);
  const onError = (cause: unknown) => setError(toApiError(cause).message);

  function submitNote(event: FormEvent) {
    event.preventDefault();
    if (!note.trim()) return;
    setError(null);
    activity.addNote.mutate(note.trim(), { onSuccess: () => setNote(''), onError });
  }

  function submitInteraction(event: FormEvent) {
    event.preventDefault();
    setError(null);
    activity.addInteraction.mutate(
      {
        type: interaction.type,
        occurredAt: new Date(interaction.occurredAt).toISOString(),
        summary: interaction.summary.trim() || undefined,
      },
      {
        onSuccess: () => setInteraction({ type: 'CALL', occurredAt: localNow(), summary: '' }),
        onError,
      },
    );
  }

  function submitReminder(event: FormEvent) {
    event.preventDefault();
    if (!reminder.title.trim()) return;
    setError(null);
    activity.addReminder.mutate(
      { title: reminder.title.trim(), dueAt: new Date(reminder.dueAt).toISOString() },
      { onSuccess: () => setReminder({ title: '', dueAt: localNow(3) }), onError },
    );
  }

  const reminders = [...detail.reminders].sort(
    (a, b) =>
      Number(Boolean(a.doneAt)) - Number(Boolean(b.doneAt)) || a.dueAt.localeCompare(b.dueAt),
  );

  return (
    <div className="flex flex-col gap-6">
      {error && <Alert tone="danger">{error}</Alert>}

      <Panel id="rappels" title="Rappels" icon={<BellRing />}>
        {reminders.length > 0 && (
          <ul className="flex flex-col gap-2">
            {reminders.map((item) => {
              const overdue = !item.doneAt && item.dueAt < new Date().toISOString();
              return (
                <li
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl border border-line p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        'font-semibold text-ink',
                        item.doneAt && 'text-steel-600 line-through',
                      )}
                    >
                      {item.title}
                    </p>
                    <p
                      className={cn(
                        'text-sm',
                        overdue ? 'font-semibold text-danger-700' : 'text-steel-600',
                      )}
                    >
                      {item.doneAt
                        ? `Fait le ${formatDateTime(item.doneAt)}`
                        : `${overdue ? 'En retard — ' : ''}${formatDateTime(item.dueAt)}`}
                    </p>
                  </div>
                  <Button
                    variant={item.doneAt ? 'ghost' : 'secondary'}
                    size="sm"
                    onClick={() =>
                      activity.setReminderDone.mutate(
                        { reminderId: item.id, done: !item.doneAt },
                        { onError },
                      )
                    }
                  >
                    {item.doneAt ? <RotateCcw aria-hidden="true" /> : <Check aria-hidden="true" />}
                    {item.doneAt ? 'Rouvrir' : 'Fait'}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        <form
          onSubmit={submitReminder}
          className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
        >
          <FormField label="Nouveau rappel" className="sm:col-span-2">
            {(field) => (
              <Input
                {...field}
                value={reminder.title}
                maxLength={200}
                placeholder="Relancer pour la proposition"
                onChange={(event) =>
                  setReminder((current) => ({ ...current, title: event.target.value }))
                }
              />
            )}
          </FormField>
          <FormField label="Échéance">
            {(field) => (
              <Input
                {...field}
                type="datetime-local"
                value={reminder.dueAt}
                onChange={(event) =>
                  setReminder((current) => ({ ...current, dueAt: event.target.value }))
                }
              />
            )}
          </FormField>
          <Button
            type="submit"
            variant="secondary"
            loading={activity.addReminder.isPending}
            disabled={!reminder.title.trim()}
          >
            <Plus aria-hidden="true" />
            Ajouter
          </Button>
        </form>
      </Panel>

      <Panel id="notes" title="Notes" icon={<MessageSquareText />}>
        <form onSubmit={submitNote} className="flex flex-col gap-3">
          <FormField label="Nouvelle note">
            {(field) => (
              <Textarea
                {...field}
                value={note}
                rows={3}
                maxLength={5000}
                placeholder="Besoins, budget, prochaines étapes…"
                onChange={(event) => setNote(event.target.value)}
              />
            )}
          </FormField>
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            className="self-end"
            loading={activity.addNote.isPending}
            disabled={!note.trim()}
          >
            Ajouter la note
          </Button>
        </form>
        {detail.notes.length > 0 && (
          <ul className="flex flex-col gap-3">
            {detail.notes.map((item) => (
              <li key={item.id} className="flex gap-3 rounded-xl bg-mist p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-relaxed whitespace-pre-line text-ink">
                    {item.body}
                  </p>
                  <p className="mt-2 text-xs text-steel-600">{formatDateTime(item.createdAt)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Supprimer cette note"
                  onClick={() => activity.deleteNote.mutate(item.id, { onError })}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel id="historique" title="Historique des échanges" icon={<CalendarClock />}>
        <form onSubmit={submitInteraction} className="grid gap-3 sm:grid-cols-2">
          <FormField label="Type d’échange">
            {(field) => (
              <Select
                {...field}
                value={interaction.type}
                onChange={(event) =>
                  setInteraction((current) => ({
                    ...current,
                    type: event.target.value as InteractionType,
                  }))
                }
              >
                {Object.entries(interactionLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
          <FormField label="Date">
            {(field) => (
              <Input
                {...field}
                type="datetime-local"
                max={localNow()}
                value={interaction.occurredAt}
                onChange={(event) =>
                  setInteraction((current) => ({ ...current, occurredAt: event.target.value }))
                }
              />
            )}
          </FormField>
          <FormField label="Résumé" optional className="sm:col-span-2">
            {(field) => (
              <Input
                {...field}
                value={interaction.summary}
                maxLength={2000}
                onChange={(event) =>
                  setInteraction((current) => ({ ...current, summary: event.target.value }))
                }
              />
            )}
          </FormField>
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            className="justify-self-end sm:col-span-2"
            loading={activity.addInteraction.isPending}
          >
            Ajouter à l’historique
          </Button>
        </form>
        {detail.interactions.length > 0 && (
          <ol className="ml-2 flex flex-col gap-4 border-l border-line pl-5">
            {detail.interactions.map((item) => (
              <li key={item.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full bg-brand-600 ring-4 ring-white"
                />
                <p className="text-sm font-semibold text-ink">
                  {interactionLabels[item.type]}{' '}
                  <span className="font-normal text-steel-600">
                    · {formatDateTime(item.occurredAt)}
                  </span>
                </p>
                {item.summary && <p className="mt-0.5 text-sm text-steel-600">{item.summary}</p>}
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}
