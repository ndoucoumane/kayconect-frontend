import { MessageCircleQuestion, Search } from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '@/components/shared/Reveal';
import { Accordion } from '@/components/ui/Accordion';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { Accent, Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { helpTopics } from '@/features/help/content';

/** Recherche insensible à la casse et aux accents. */
const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export function HelpPage() {
  const [query, setQuery] = useState('');
  const needle = normalize(query.trim());
  const topics = helpTopics
    .map((topic) => ({
      ...topic,
      articles: needle
        ? topic.articles.filter((article) =>
            normalize(`${article.question} ${article.answer.join(' ')}`).includes(needle),
          )
        : topic.articles,
    }))
    .filter((topic) => topic.articles.length > 0);
  const count = topics.reduce((sum, topic) => sum + topic.articles.length, 0);

  return (
    <>
      <title>{`Centre d’aide — ${brand.name}`}</title>
      <meta
        name="description"
        content="Guides KayConnect : créer et personnaliser sa carte, la partager, gérer ses contacts, son abonnement et ses cartes NFC."
      />
      <section className="bg-mist py-16 md:py-20">
        <Container>
          <Reveal className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <Eyebrow>Centre d’aide</Eyebrow>
            <Heading as="h1" size="xl" className="mt-4">
              Comment pouvons-nous <Accent>vous aider</Accent> ?
            </Heading>
            <div className="mt-8 w-full max-w-xl">
              <label htmlFor="recherche-aide" className="sr-only">
                Rechercher dans l’aide
              </label>
              <Input
                id="recherche-aide"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="QR Code, abonnement, mot de passe…"
                leadingIcon={<Search />}
              />
            </div>
            <p aria-live="polite" className="mt-3 text-sm text-steel-600">
              {needle ? `${count} réponse${count > 1 ? 's' : ''}` : ''}
            </p>
          </Reveal>
        </Container>
      </section>

      <Container className="py-16 md:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="Thèmes" className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
            <ul className="flex flex-col gap-1">
              {topics.map((topic) => (
                <li key={topic.id}>
                  <a
                    href={`#${topic.id}`}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-steel-600 focus-ring hover:bg-mist hover:text-ink"
                  >
                    <topic.icon aria-hidden="true" className="size-4 text-brand-600" />
                    {topic.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex min-w-0 flex-col gap-12">
            {topics.length === 0 && (
              <p className="text-fg-muted">
                Aucune réponse pour « {query} ». Essayez un autre mot, ou contactez-nous.
              </p>
            )}
            {topics.map((topic) => (
              <section
                key={topic.id}
                id={topic.id}
                aria-labelledby={`${topic.id}-titre`}
                className="scroll-mt-28"
              >
                <h2
                  id={`${topic.id}-titre`}
                  className="flex items-center gap-3 text-title-sm text-ink"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <topic.icon aria-hidden="true" className="size-[18px]" />
                  </span>
                  {topic.title}
                </h2>
                <Accordion
                  className="mt-4"
                  items={topic.articles.map((article) => ({
                    id: article.id,
                    title: article.question,
                    content: (
                      <div className="flex flex-col gap-3">
                        {article.answer.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                      </div>
                    ),
                  }))}
                />
              </section>
            ))}

            <div className="flex flex-col items-start gap-4 rounded-2xl surface-night p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-start gap-4">
                <MessageCircleQuestion
                  aria-hidden="true"
                  className="mt-1 size-6 shrink-0 text-accent"
                />
                <div>
                  <p className="text-title-sm text-fg">Vous ne trouvez pas votre réponse ?</p>
                  <p className="mt-1 text-fg-muted">Notre équipe à Dakar vous répond.</p>
                </div>
              </div>
              <ButtonLink to={routes.contact} variant="inverse">
                Nous contacter
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
