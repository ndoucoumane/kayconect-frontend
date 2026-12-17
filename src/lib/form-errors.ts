import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { toApiError, type ApiError } from '@/services/api/api-error';

/**
 * Reporte une erreur serveur sur un formulaire React Hook Form :
 * les erreurs de champ du ProblemDetail vont sous les champs, le reste en erreur globale (`root`).
 * `fieldMap` traduit les noms de champs du backend vers ceux du formulaire.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fieldMap: Partial<Record<string, Path<T>>> = {},
  codeToField: Partial<Record<string, Path<T>>> = {},
): ApiError {
  const apiError = toApiError(error);
  let mapped = false;

  for (const [field, message] of Object.entries(apiError.fieldErrors)) {
    const target = fieldMap[field] ?? (field as Path<T>);
    setError(target, { type: 'server', message });
    mapped = true;
  }

  const codeField = apiError.code ? codeToField[apiError.code] : undefined;
  if (codeField) {
    setError(codeField, { type: 'server', message: apiError.message });
    mapped = true;
  }

  if (!mapped) setError('root.server', { type: 'server', message: apiError.message });
  return apiError;
}
