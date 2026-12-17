import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Logo } from '@/components/shared/Logo';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Accent, Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { ResendVerification } from '@/features/auth/components/ResendVerification';
import { useAuth } from '@/features/auth/session/use-auth';

const upcoming = [
  'Vue d’ensemble de votre activité',
  'Création et gestion de vos cartes',
  'Personnalisation dans le Design Studio',
  'QR Code, contacts et statistiques',
];

/**
 * Accueil provisoire de l'espace connecté : confirme la session de bout en bout.
 * Il sera remplacé par le tableau de bord au Lot 4.
 */
export function AppHomePage() {
  const { account, logout } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  if (!account) return null;

  async function handleLogout() {
    setSigningOut(true);
    await logout();
    navigate(routes.home, { replace: true });
  }

  return (
    <div className="min-h-dvh bg-mist">
      <title>{`Mon espace — ${brand.name}`}</title>
      <header className="border-b border-line bg-white">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-steel-600 sm:inline">{account.email}</span>
            <Button variant="secondary" size="sm" onClick={handleLogout} loading={signingOut}>
              {!signingOut && <LogOut aria-hidden="true" />}
              Se déconnecter
            </Button>
          </div>
        </Container>
      </header>

      <main id="contenu">
        <Container className="py-14 md:py-20">
          <Eyebrow>Mon espace</Eyebrow>
          <Heading as="h1" size="xl" className="mt-4">
            Bonjour {account.firstName}, bienvenue sur <Accent>KayConect</Accent>.
          </Heading>

          {!account.emailVerified && (
            <Alert
              tone="warning"
              title="Confirmez votre adresse email"
              className="mt-8 max-w-2xl"
              action={<ResendVerification email={account.email} className="max-w-xs" />}
            >
              Un lien de confirmation a été envoyé à {account.email}. Confirmez votre adresse pour
              sécuriser votre compte.
            </Alert>
          )}

          <section
            aria-labelledby="bientot-titre"
            className="mt-10 max-w-2xl rounded-2xl border border-line bg-white p-7 sm:p-9"
          >
            <Badge tone="brand">Bientôt disponible</Badge>
            <h2 id="bientot-titre" className="mt-4 text-title-md text-ink">
              Votre tableau de bord est en préparation
            </h2>
            <p className="mt-2 text-steel-600">
              Vous êtes bien connecté. Les outils de votre espace arrivent très prochainement :
            </p>
            <ul className="mt-5 flex flex-col gap-2.5 text-ink">
              {upcoming.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-600" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </Container>
      </main>
    </div>
  );
}
