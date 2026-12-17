import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Petit libellé de section : majuscules, lettres espacées, couleur d'accent. */
export function Eyebrow({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-eyebrow text-accent uppercase', className)} {...props} />;
}

/** Mot ou expression mis en valeur dans un titre (bleu sur fond clair, pervenche sur fond nuit). */
export function Accent({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('text-accent', className)} {...props} />;
}

type HeadingLevel = 'h1' | 'h2' | 'h3';
type HeadingSize = 'display' | 'hero' | 'xl' | 'lg' | 'md' | 'sm';

const headingSizes: Record<HeadingSize, string> = {
  display: 'text-display',
  hero: 'text-hero',
  xl: 'text-title-xl',
  lg: 'text-title-lg',
  md: 'text-title-md',
  sm: 'text-title-sm',
};

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  as?: HeadingLevel;
  size?: HeadingSize;
};

/** Titre : le niveau sémantique (`as`) est indépendant de la taille visuelle (`size`). */
export function Heading({ as: Tag = 'h2', size = 'xl', className, ...props }: HeadingProps) {
  return <Tag className={cn('text-balance text-fg', headingSizes[size], className)} {...props} />;
}

type SectionHeadingProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  as?: HeadingLevel;
  size?: HeadingSize;
  align?: 'start' | 'center';
  className?: string;
};

/** En-tête de section standard : libellé, grand titre, description optionnelle. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  as = 'h2',
  size = 'xl',
  align = 'start',
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'flex max-w-3xl flex-col gap-5',
        align === 'center' && 'mx-auto items-center text-center',
        className,
      )}
    >
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading as={as} size={size}>
        {title}
      </Heading>
      {description && (
        <p className="max-w-2xl text-body-lg text-pretty text-fg-muted">{description}</p>
      )}
    </div>
  );
}
