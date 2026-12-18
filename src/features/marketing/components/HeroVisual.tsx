import { PhoneCardPreview } from './PhoneCardPreview';
import { PhysicalCard } from './PhysicalCard';

/** Composition du hero : smartphone et carte physique. */
export function HeroVisual() {
  return (
    <div className="relative mx-auto h-[480px] w-full max-w-[540px] sm:h-[610px]">
      {/* Halo discret derrière la composition */}
      <div
        aria-hidden="true"
        className="absolute inset-x-[8%] top-[10%] bottom-[6%] rounded-full bg-[radial-gradient(closest-side,rgb(36_69_216/0.12),transparent)]"
      />

      <PhysicalCard className="absolute bottom-[9%] left-0 z-0 w-[58%] max-w-[300px] -rotate-[9deg] sm:bottom-[12%]" />

      <PhoneCardPreview
        withShare
        className="absolute top-0 right-[6%] z-10 w-[62%] max-w-[290px] rotate-[3deg] sm:right-[10%]"
      />
    </div>
  );
}
