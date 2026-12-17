import { useMutation } from '@tanstack/react-query';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { toApiError } from '@/services/api/api-error';
import { authService } from '../api';

/** Bouton « Renvoyer l'email de confirmation », avec retour visuel. */
export function ResendVerification({ email, className }: { email: string; className?: string }) {
  const mutation = useMutation({ mutationFn: () => authService.resendVerification(email) });

  return (
    <div className={className}>
      {mutation.isSuccess && (
        <Alert tone="success" className="mb-3">
          {mutation.data.message}
        </Alert>
      )}
      {mutation.isError && (
        <Alert tone="danger" className="mb-3">
          {toApiError(mutation.error).message}
        </Alert>
      )}
      <Button
        size="lg"
        fullWidth
        loading={mutation.isPending}
        disabled={mutation.isSuccess}
        onClick={() => mutation.mutate()}
      >
        {mutation.isSuccess ? 'Email renvoyé' : 'Renvoyer l’email de confirmation'}
      </Button>
    </div>
  );
}
