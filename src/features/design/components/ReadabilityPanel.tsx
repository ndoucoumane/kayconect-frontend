import { CircleCheck, TriangleAlert } from 'lucide-react';
import type { ReadabilityIssue } from '../design-logic';

/** Résultat du contrôle de lisibilité (contraste WCAG), mis à jour en direct. */
export function ReadabilityPanel({
  issues,
  advice = [],
}: {
  issues: ReadabilityIssue[];
  /** Conseils non bloquants. */
  advice?: ReadabilityIssue[];
}) {
  const tips =
    advice.length > 0 ? (
      <ul className="mt-2 flex flex-col gap-1 rounded-xl bg-mist p-3 text-sm text-steel-600">
        {advice.map((item) => (
          <li key={item.id}>Conseil : {item.message}</li>
        ))}
      </ul>
    ) : null;
  if (issues.length === 0) {
    return (
      <div>
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl bg-success-50 p-3 text-sm font-medium text-success-700"
        >
          <CircleCheck aria-hidden="true" className="mt-px size-4 shrink-0" />
          Textes lisibles sur le fond et les blocs.
        </p>
        {tips}
      </div>
    );
  }
  return (
    <div role="alert" className="rounded-xl bg-warning-50 p-3 text-sm text-warning-700">
      <p className="flex items-center gap-2 font-bold">
        <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
        Lisibilité insuffisante
      </p>
      <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">
        {issues.map((issue) => (
          <li key={issue.id}>{issue.message}</li>
        ))}
      </ul>
      <p className="mt-2">
        Ajustez les couleurs : le design ne peut pas être enregistré en l’état.
      </p>
    </div>
  );
}
