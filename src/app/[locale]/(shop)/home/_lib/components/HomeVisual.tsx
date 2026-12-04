import Image from 'next/image';

import { cn } from '@/shared/styles/cn';

export type HomeSectionId = 'opening' | 'fabrics' | 'styles' | 'tailoring-process' | 'ready-to-wear' | 'contact';

interface HomeVisualProps {
  /** The section this image belongs to; the scroll-driven scene (ticket 69) replaces the slot by this name. */
  readonly section: HomeSectionId;
  readonly src: string;
  readonly alt: string;
  readonly sizes: string;
  readonly priority?: boolean;
  readonly className?: string;
}

/**
 * One section's static image slot. The photos under `public/images/atelier/` are temporary
 * stand-ins until the store supplies its own (see `CREDITS.md` there for licence and limits).
 */
export function HomeVisual({ section, src, alt, sizes, priority = false, className }: HomeVisualProps): React.JSX.Element {
  return (
    <div data-home-visual={section} className={cn('bg-muted relative overflow-hidden', className)}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
