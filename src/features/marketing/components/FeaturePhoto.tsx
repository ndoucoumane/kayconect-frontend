import type { CSSProperties, ReactNode } from 'react';
import collectionImage from '@/assets/features/cartes-collection.jpg';
import studioImage from '@/assets/features/cartes-studio.jpg';
import woodImage from '@/assets/features/cartes-bois.jpg';
import { type FeaturePhotoKind, sampleProfile } from '../content';

/**
 * Photo de cartes physiques, recadrée au format du bloc (16:9), avec les coordonnées
 * de la carte d'exemple imprimées dessus. Toutes les mesures sont en pixels de l'image source :
 * le texte suit ainsi la photo quelle que soit la taille d'affichage.
 */
type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Zone affichée : origine et largeur ; la hauteur découle du format 16:9. */
  crop: { x: number; y: number; width: number };
  print?: (at: Printer) => ReactNode;
};

type Printer = (x: number, y: number, size: number) => CSSProperties;

const photos: Record<FeaturePhotoKind, Photo> = {
  studio: {
    src: studioImage,
    width: 1600,
    height: 893,
    crop: { x: 360, y: 215, width: 880 },
    alt: `Trois cartes KayConnect posées sur un socle : métal, blanche et bois. La carte blanche porte le nom de ${sampleProfile.name}, ${sampleProfile.role} chez ${sampleProfile.company}.`,
    // La carte blanche est légèrement inclinée (bord supérieur de 330 à 345 px).
    print: (at) => (
      <div className="absolute inset-0 origin-[41%_39%] rotate-[2.6deg] text-[#2a2d33]">
        <span
          className="absolute font-bold tracking-[0.18em] text-[#8a8f98] uppercase"
          style={at(656, 354, 9)}
        >
          {sampleProfile.company}
        </span>
        <span
          className="absolute leading-none font-extrabold tracking-[-0.01em]"
          style={at(656, 498, 21)}
        >
          {sampleProfile.name}
        </span>
        <span
          className="absolute leading-none font-medium text-[#6b707a]"
          style={at(656, 524, 10.5)}
        >
          {sampleProfile.role}
        </span>
      </div>
    ),
  },
  'wood-front': {
    src: woodImage,
    width: 768,
    height: 768,
    crop: { x: 74, y: 30, width: 620 },
    alt: `Carte KayConnect en bois de noyer au nom de ${sampleProfile.name}, ${sampleProfile.role} chez ${sampleProfile.company}.`,
    print: (at) => (
      <div className="absolute inset-0 text-center text-white/95 [&>span]:-translate-x-1/2 [&>span]:whitespace-nowrap">
        <span
          className="absolute leading-none font-semibold tracking-[0.12em] uppercase"
          style={at(384, 172, 36)}
        >
          {sampleProfile.name}
        </span>
        <span
          className="absolute leading-none font-medium tracking-[0.2em] uppercase"
          style={at(384, 222, 11)}
        >
          {sampleProfile.role}
        </span>
        <span
          className="absolute leading-none font-bold tracking-[0.3em] text-white/75 uppercase"
          style={at(384, 318, 9)}
        >
          {sampleProfile.company}
        </span>
      </div>
    ),
  },
  'wood-back': {
    src: woodImage,
    width: 768,
    height: 768,
    crop: { x: 74, y: 362, width: 620 },
    alt: `Verso d'une carte KayConnect en bois : un QR Code et le nom de ${sampleProfile.name}.`,
    print: (at) => (
      <div className="absolute inset-0 text-center text-white/95 [&>span]:-translate-x-1/2 [&>span]:whitespace-nowrap">
        <span
          className="absolute leading-none font-semibold tracking-[0.14em] uppercase"
          style={at(384, 597, 16)}
        >
          {sampleProfile.name}
        </span>
        <span
          className="absolute leading-none font-medium tracking-[0.08em] text-white/75"
          style={at(384, 621, 9)}
        >
          /c/{sampleProfile.slug}
        </span>
      </div>
    ),
  },
  collection: {
    src: collectionImage,
    width: 1024,
    height: 1024,
    crop: { x: 40, y: 240, width: 970 },
    alt: 'Six cartes KayConnect aux finitions variées : métal brossé, noir mat, blanc et rouge, vert d’eau, noyer et érable.',
  },
};

export function FeaturePhoto({ kind }: { kind: FeaturePhotoKind }) {
  const { src, alt, width, height, crop, print } = photos[kind];
  const cropHeight = (crop.width * 9) / 16;
  // Positions en % de l'image, tailles en cqw : l'image entière est le conteneur de référence.
  const at: Printer = (x, y, size) => ({
    left: `${(x / width) * 100}%`,
    top: `${(y / height) * 100}%`,
    fontSize: `${(size / width) * 100}cqw`,
  });

  return (
    <div className="absolute inset-0 transition-transform duration-500 group-hover/card:scale-[1.03]">
      <div
        className="@container absolute"
        style={{
          width: `${(width / crop.width) * 100}%`,
          aspectRatio: `${width} / ${height}`,
          left: `${(-crop.x / crop.width) * 100}%`,
          top: `${(-crop.y / cropHeight) * 100}%`,
        }}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full"
        />
        {print && <div aria-hidden="true">{print(at)}</div>}
      </div>
    </div>
  );
}
