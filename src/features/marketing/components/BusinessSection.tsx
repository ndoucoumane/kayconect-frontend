import { LogoMark } from '@/components/shared/Logo';
import { Reveal } from '@/components/shared/Reveal';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { TextLink } from '@/components/ui/TextLink';
import { Accent, Eyebrow, Heading } from '@/components/ui/Typography';
import { homeSections, routes } from '@/constants/routes';
import { businessFeatures } from '../content';

const team = [
  { initials: 'MS', name: 'Moussa Sow', role: 'Directeur général' },
  { initials: 'FN', name: 'Fatou Ndiaye', role: 'Responsable marketing' },
  { initials: 'IK', name: 'Ibrahima Kane', role: 'Chargé d’affaires' },
];

/** Cartes d'une même équipe, harmonisées aux couleurs de l'entreprise (illustration). */
function TeamCardsVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[300px] w-full max-w-[420px] sm:h-[340px]"
    >
      {team.map((member, index) => (
        <div
          key={member.initials}
          className="absolute flex w-[78%] items-center gap-3 rounded-2xl bg-white p-4 shadow-dialog sm:p-5"
          style={{
            top: `${index * 30}%`,
            left: `${index * 11}%`,
            transform: `rotate(${(index - 1) * 3}deg)`,
            zIndex: index,
          }}
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-extrabold text-white">
            {member.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-extrabold tracking-tight text-ink">{member.name}</p>
            <p className="truncate text-xs text-steel-600">{member.role}</p>
          </div>
          <LogoMark className="size-6" />
        </div>
      ))}
    </div>
  );
}

export function BusinessSection() {
  return (
    <section
      id={homeSections.business}
      aria-labelledby="entreprises-titre"
      className="py-20 md:py-28"
    >
      <Container>
        <div className="relative isolate overflow-hidden rounded-3xl surface-night px-6 py-14 sm:px-10 md:py-16 lg:px-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-32 -z-10 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(147_166_242/0.18),transparent)]"
          />
          <div className="grid items-center gap-12 lg:grid-cols-[1.25fr_0.75fr]">
            <Reveal className="flex flex-col">
              <Eyebrow>Entreprises et organisations</Eyebrow>
              <Heading id="entreprises-titre" size="xl" className="mt-5">
                Toute votre équipe. <br className="hidden sm:block" />
                Une identité professionnelle <Accent>cohérente</Accent>.
              </Heading>
              <p className="mt-6 max-w-xl text-body-lg text-pretty text-fg-muted">
                Gérez les cartes numériques de vos collaborateurs depuis un espace centralisé.
                Harmonisez votre image de marque et facilitez les échanges professionnels au sein de
                votre organisation.
              </p>
              <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <ButtonLink to={routes.business} variant="inverse" size="lg">
                  Découvrir KayConnect Business
                </ButtonLink>
                <TextLink to={routes.contact} arrow className="text-white">
                  Contacter notre équipe
                </TextLink>
              </div>
            </Reveal>
            <Reveal delay={150}>
              <TeamCardsVisual />
            </Reveal>
          </div>

          <ul className="mt-14 grid gap-x-10 gap-y-8 border-t border-border pt-10 sm:grid-cols-2 lg:grid-cols-3">
            {businessFeatures.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-4">
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-accent ring-1 ring-white/10">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="font-bold text-fg">{title}</h3>
                  <p className="mt-1 text-[0.9375rem] leading-relaxed text-fg-muted">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
