import { useSearchParams } from 'react-router';

/**
 * Filtres et page d'une liste, conservés dans l'adresse (lien partageable, retour arrière).
 * Changer un filtre revient à la première page.
 */
export function useListParams() {
  const [params, setParams] = useSearchParams();
  const get = (key: string) => params.get(key) || undefined;
  const update = (next: Record<string, string | undefined>) => {
    const merged = new URLSearchParams(params);
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value);
      else merged.delete(key);
    }
    if (!('page' in next)) merged.delete('page');
    setParams(merged, { replace: true });
  };
  return {
    get,
    page: Number(params.get('page') ?? 0),
    update,
    setPage: (page: number) => update({ page: page > 0 ? String(page) : undefined }),
  };
}
