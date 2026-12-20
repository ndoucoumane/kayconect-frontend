/**
 * Forme minimale d'une erreur axios. On teste le marqueur `isAxiosError` plutôt que d'importer
 * axios : ce module est chargé au démarrage et ne doit pas embarquer la couche réseau.
 */
type AxiosLikeError = {
  isAxiosError: true;
  code?: string | undefined;
  response?: { status: number; data: unknown } | undefined;
};

function isAxiosError(error: unknown): error is AxiosLikeError {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { isAxiosError?: unknown }).isAxiosError === true
  );
}

/** Type des erreurs du backend (ProblemDetail), à accepter en plus d'un fichier attendu. */
export const PROBLEM_JSON = 'application/problem+json';

/** Erreur normalisée renvoyée par la couche services, quel que soit le transport. */
export class ApiError extends Error {
  readonly status: number | null;
  readonly code: string | null;
  readonly fieldErrors: Readonly<Record<string, string>>;

  constructor(
    message: string,
    options: {
      status?: number | null;
      code?: string | null;
      fieldErrors?: Record<string, string>;
    } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status ?? null;
    this.code = options.code ?? null;
    this.fieldErrors = options.fieldErrors ?? {};
  }
}

/** Sous-ensemble du format RFC 9457 (ProblemDetail) renvoyé par le backend Spring Boot. */
type ProblemDetail = {
  title?: string;
  detail?: string;
  status?: number;
  code?: string;
  errors?: Array<{ field?: string; message?: string }>;
};

const NETWORK_MESSAGE =
  'Impossible de joindre le serveur KayConnect. Vérifiez votre connexion puis réessayez.';
const TIMEOUT_MESSAGE =
  'Le serveur met trop de temps à répondre. Réessayez dans quelques instants.';
const GENERIC_MESSAGE = 'Une erreur inattendue est survenue. Veuillez réessayer.';

/** Message de repli selon le statut HTTP, lorsque le serveur ne fournit pas de détail. */
function messageForStatus(status: number): string {
  if (status === 400) return 'Les informations envoyées sont invalides. Vérifiez le formulaire.';
  if (status === 401) return 'Votre session a expiré. Veuillez vous reconnecter.';
  if (status === 403) return 'Vous n’avez pas l’autorisation d’effectuer cette action.';
  if (status === 404) return 'L’élément demandé est introuvable. Il a peut-être été supprimé.';
  if (status === 409)
    return 'Cette donnée a été modifiée entre-temps. Rechargez la page puis réessayez.';
  if (status === 413) return 'Le fichier est trop volumineux.';
  if (status === 415) return 'Ce format de fichier n’est pas accepté.';
  if (status === 429) return 'Trop de tentatives. Patientez quelques instants avant de réessayer.';
  if (status >= 500)
    return 'Le service KayConnect est momentanément indisponible. Réessayez dans quelques instants.';
  return GENERIC_MESSAGE;
}

function isProblemDetail(value: unknown): value is ProblemDetail {
  return typeof value === 'object' && value !== null;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (isAxiosError(error)) {
    if (!error.response) {
      return new ApiError(error.code === 'ECONNABORTED' ? TIMEOUT_MESSAGE : NETWORK_MESSAGE);
    }

    const { status, data } = error.response;
    const problem = isProblemDetail(data) ? data : {};
    const fieldErrors: Record<string, string> = {};
    for (const item of problem.errors ?? []) {
      if (item.field && item.message) fieldErrors[item.field] = item.message;
    }
    return new ApiError(problem.detail ?? messageForStatus(status), {
      status,
      code: problem.code ?? null,
      fieldErrors,
    });
  }

  return new ApiError(GENERIC_MESSAGE);
}
