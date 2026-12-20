import { Container } from '@/components/ui/Container';
import { cn } from '@/lib/cn';
import { highlights } from '../content';

/** Atouts du produit, présentés en grands chiffres (faits produit, pas d'indicateurs inventés). */
export function HighlightsSection() {
  return (
    <section aria-label="L’essentiel de KayConnect" className="border-b border-line bg-white">
      <Container>
        <ul className="grid grid-cols-2 lg:grid-cols-4">
          {highlights.map((item, index) => (
            <li
              key={item.label}
              className={cn(
                'flex flex-col items-center border-line px-4 py-10 text-center lg:border-r lg:border-b-0 lg:py-14 lg:last:border-r-0',
                index % 2 === 0 && 'border-r',
                index < 2 && 'border-b',
              )}
            >
              <p className="flex items-start text-[clamp(2.75rem,2rem+2.5vw,4rem)] leading-none font-extrabold tracking-[-0.05em] text-night">
                {item.value}
                <span className="mt-1 ml-1 text-[0.95rem] font-bold tracking-normal text-brand-600 sm:text-base">
                  {item.unit}
                </span>
              </p>
              <p className="mt-4 max-w-[15rem] text-[0.9375rem] leading-snug text-pretty text-steel-600">
                {item.label}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
