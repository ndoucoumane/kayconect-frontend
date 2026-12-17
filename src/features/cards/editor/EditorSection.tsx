import type { ReactNode } from 'react';

/** Bloc de l'éditeur, repérable par une ancre (#id) depuis la navigation de sections. */
export function EditorSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titre`}
      className="scroll-mt-24 rounded-2xl border border-line bg-white p-5 sm:p-7"
    >
      <h2 id={`${id}-titre`} className="text-title-sm text-ink">
        {title}
      </h2>
      {description && <p className="mt-1 text-sm text-steel-600">{description}</p>}
      <div className="mt-6 flex flex-col gap-5">{children}</div>
    </section>
  );
}
