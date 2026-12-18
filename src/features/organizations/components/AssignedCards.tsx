import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Building2 } from 'lucide-react';
import { CardStatusBadge } from '@/features/cards/components/CardStatusBadge';
import { assignedCardsQuery } from '../queries';

/** Cartes d'entreprise attribuées à l'utilisateur connecté (affichées seulement s'il y en a). */
export function AssignedCards() {
  const cards = useQuery(assignedCardsQuery());
  const list = cards.data?.content ?? [];
  if (list.length === 0) return null;
  return (
    <section
      aria-labelledby="cartes-attribuees"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-7"
    >
      <div>
        <h2 id="cartes-attribuees" className="flex items-center gap-2 text-title-sm text-ink">
          <Building2 aria-hidden="true" className="size-5 text-brand-600" />
          Cartes de votre entreprise
        </h2>
        <p className="mt-1 text-sm text-steel-600">
          Attribuées par votre organisation, qui en gère le contenu et le design.
        </p>
      </div>
      <ul className="flex flex-col divide-y divide-line">
        {list.map((card) => (
          <li key={card.id} className="flex flex-wrap items-center gap-3 py-3">
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2 font-semibold text-ink">
              {card.label}
              <CardStatusBadge status={card.status} />
            </span>
            {card.status === 'ACTIVE' && (
              <a
                href={card.permanentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 rounded-sm text-sm font-semibold text-brand-600 focus-ring hover:underline"
              >
                Voir la carte
                <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only">(nouvel onglet)</span>
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
