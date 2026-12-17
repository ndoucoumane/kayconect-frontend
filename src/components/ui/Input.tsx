import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '@/lib/cn';
import { controlBase } from './form-control-styles';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  ref?: Ref<HTMLInputElement>;
  /** Icône décorative affichée à gauche (ex. recherche). */
  leadingIcon?: ReactNode;
};

export function Input({ leadingIcon, className, ...props }: InputProps) {
  if (!leadingIcon)
    return <input className={cn(controlBase, 'h-11 px-3.5', className)} {...props} />;

  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-steel-400 [&_svg]:size-[1.125rem]"
      >
        {leadingIcon}
      </span>
      <input className={cn(controlBase, 'h-11 pr-3.5 pl-10', className)} {...props} />
    </div>
  );
}
