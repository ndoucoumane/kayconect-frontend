import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';
import type { QrCode } from '@/types/qr';
import { qrService } from '../api';
import { qrKeys } from '../queries';
import { renderQrSvg } from '../qr-render';

/** Affichage du QR Code enregistré : image du serveur, ou rendu du navigateur en démonstration. */
export function QrImage({ qr, alt, className }: { qr: QrCode; alt: string; className?: string }) {
  const image = useQuery({
    queryKey: qrKeys.image(qr.cardId, qr.renderVersion),
    queryFn: async () => {
      if (qrService.generatedInBrowser) {
        const svg = await renderQrSvg(qr.encodedUrl, qr);
        return {
          url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
          revoke: false,
        };
      }
      const { blob } = await qrService.download(qr.cardId, 'png', 512);
      return { url: URL.createObjectURL(blob), revoke: true };
    },
    staleTime: Infinity,
    gcTime: 60_000,
  });

  // Libère l'URL temporaire d'une image téléchargée lorsqu'elle n'est plus affichée.
  const url = image.data?.url;
  const revoke = image.data?.revoke;
  useEffect(
    () => () => {
      if (url && revoke) URL.revokeObjectURL(url);
    },
    [url, revoke],
  );

  if (image.isError) {
    return (
      <p
        role="alert"
        className={cn(
          'flex aspect-square items-center justify-center p-6 text-center text-sm text-danger-600',
          className,
        )}
      >
        Le QR Code n’a pas pu être affiché.
      </p>
    );
  }
  if (!url) return <Skeleton className={cn('aspect-square', className)} />;
  return <img src={url} alt={alt} className={cn('aspect-square', className)} />;
}
