import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type RevealProps = HTMLAttributes<HTMLDivElement> & {
  /** Décalage en millisecondes, pour échelonner les éléments d'une grille. */
  delay?: number;
};

/**
 * Apparition progressive au premier passage dans le viewport.
 * Sous prefers-reduced-motion, l'animation est neutralisée et le contenu s'affiche immédiatement.
 */
export function Reveal({ delay = 0, className, style, ...props }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(visible ? 'animate-fade-up' : 'opacity-0', className)}
      style={{ animationDelay: delay ? `${delay}ms` : undefined, ...style }}
      {...props}
    />
  );
}
