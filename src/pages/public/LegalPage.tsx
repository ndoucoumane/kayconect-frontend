import { Link } from 'react-router';
import { Container } from '@/components/ui/Container';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import type { LegalDocument } from '@/features/legal/content';
import { formatLongDate } from '@/lib/format';

const related = [
  { to: routes.terms, label: 'Conditions générales' },
  { to: routes.privacy, label: 'Confidentialité' },
  { to: routes.legalNotice, label: 'Mentions légales' },
];

/** Page légale : sommaire, sections numérotées et liens vers les autres documents. */
export function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <>
      <title>{`${document.title} — ${brand.name}`}</title>
      <meta name="description" content={document.description} />
      <div className="py-16 md:py-24">
        <Container>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
            <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
              <nav aria-label="Sommaire" className="flex flex-col gap-4">
                <p className="text-eyebrow text-steel-600 uppercase">Sommaire</p>
                <ol className="flex flex-col gap-2 text-sm">
                  {document.sections.map((section, index) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="rounded-sm text-steel-600 focus-ring hover:text-brand-600"
                      >
                        {index + 1}. {section.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>

            <article className="max-w-3xl">
              <Eyebrow>Informations légales</Eyebrow>
              <Heading as="h1" size="xl" className="mt-4">
                {document.title}
              </Heading>
              <p className="mt-4 text-sm text-steel-600">
                Dernière mise à jour : {formatLongDate(document.updatedAt)}
              </p>
              <p className="mt-6 text-body-lg text-pretty text-fg-muted">{document.intro}</p>

              <div className="mt-12 flex flex-col gap-10">
                {document.sections.map((section, index) => (
                  <section key={section.id} id={section.id} className="scroll-mt-28">
                    <h2 className="text-title-sm text-ink">
                      {index + 1}. {section.title}
                    </h2>
                    <div className="mt-4 flex flex-col gap-4 text-[0.9875rem] leading-relaxed text-steel-600">
                      {section.blocks.map((block, blockIndex) =>
                        typeof block === 'string' ? (
                          <p key={blockIndex}>{block}</p>
                        ) : (
                          <ul key={blockIndex} className="flex list-disc flex-col gap-2 pl-5">
                            {block.list.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        ),
                      )}
                    </div>
                  </section>
                ))}
              </div>

              <nav
                aria-label="Autres documents"
                className="mt-16 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-8 text-sm"
              >
                {related.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="rounded-sm font-semibold text-brand-600 focus-ring hover:underline"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </article>
          </div>
        </Container>
      </div>
    </>
  );
}
