import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Compose des classes Tailwind en résolvant les conflits (ex. `px-4` puis `px-6`). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
