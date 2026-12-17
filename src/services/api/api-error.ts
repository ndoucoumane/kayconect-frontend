import { isAxiosError } from 'axios';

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
  'Impossible de joindre le serveur KayConect. Vérifiez votre connexion puis réessayez.';
const GENERIC_MESSAGE = 'Une erreur inattendue est survenue. Veuillez réessayer.';

function isProblemDetail(value: unknown): value is ProblemDetail {
  return typeof value === 'object' && value !== null;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (isAxiosError(error)) {
    if (!error.response) return new ApiError(NETWORK_MESSAGE);

    const { status, data } = error.response;
    const problem = isProblemDetail(data) ? data : {};
    const fieldErrors: Record<string, string> = {};
    for (const item of problem.errors ?? []) {
      if (item.field && item.message) fieldErrors[item.field] = item.message;
    }
    return new ApiError(problem.detail ?? problem.title ?? GENERIC_MESSAGE, {
      status,
      code: problem.code ?? null,
      fieldErrors,
    });
  }

  return new ApiError(GENERIC_MESSAGE);
}
