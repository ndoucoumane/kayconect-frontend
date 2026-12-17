import { Alert } from '@/components/ui/Alert';
import { USE_API } from '@/config/env';
import { DEMO_ACCOUNT, DEMO_EMAIL_TOKEN } from '@/mocks/demo-accounts';

type DemoModeNoticeProps = { variant: 'login' | 'email' | 'token' };

/** Signale le mode démonstration : aucune donnée n'est envoyée au serveur, aucun email n'est expédié. */
export function DemoModeNotice({ variant }: DemoModeNoticeProps) {
  // Constante de compilation : dans un build « api », les identifiants de démonstration sont retirés.
  if (USE_API) return null;
  return (
    <Alert tone="warning" title="Mode démonstration" className="mb-6">
      {variant === 'login' && (
        <>
          Aucune donnée n’est envoyée au serveur. Compte de démonstration :{' '}
          <strong>{DEMO_ACCOUNT.email}</strong> / <strong>{DEMO_ACCOUNT.password}</strong>
        </>
      )}
      {variant === 'email' && (
        <>Aucune donnée n’est envoyée au serveur et aucun email n’est expédié.</>
      )}
      {variant === 'token' && (
        <>
          Aucun email n’est expédié. Pour tester cette page, utilisez le jeton{' '}
          <strong>?token={DEMO_EMAIL_TOKEN}</strong> dans l’adresse.
        </>
      )}
    </Alert>
  );
}
