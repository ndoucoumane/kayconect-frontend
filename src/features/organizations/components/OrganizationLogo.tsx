import { cn } from '@/lib/cn';
import type { OrganizationSummary } from '@/types/organization';

/** Logo de l'organisation, ou ses initiales sur la couleur de marque. */
export function OrganizationLogo({
  organization,
  className,
}: {
  organization: Pick<OrganizationSummary, 'name' | 'logoUrl'> & { brandColor?: string | undefined };
  className?: string;
}) {
  const initials = organization.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');
  return organization.logoUrl ? (
    <img
      src={organization.logoUrl}
      alt=""
      className={cn('shrink-0 rounded-xl bg-white object-contain ring-1 ring-line', className)}
    />
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white',
        className,
      )}
      style={{ background: organization.brandColor ?? '#2445D8' }}
    >
      {initials}
    </span>
  );
}
