import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge doit connaître l'échelle typographique KayConnect (src/styles/index.css) :
 * sans cela, `text-eyebrow` serait pris pour une couleur et supprimé face à `text-accent`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'display',
        'hero',
        'title-xl',
        'title-lg',
        'title-md',
        'title-sm',
        'body-lg',
        'body',
        'eyebrow',
      ],
    },
  },
});

/** Compose des classes Tailwind en résolvant les conflits (ex. `px-4` puis `px-6`). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
