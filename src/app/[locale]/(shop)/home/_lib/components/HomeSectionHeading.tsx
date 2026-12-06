import { cn } from '@/shared/styles/cn';

interface HomeSectionHeadingProps {
  readonly headingId: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly className?: string;
}

/** Eyebrow, `h2` and lead paragraph shared by sections 2–6 of the atelier home page. */
export function HomeSectionHeading({ headingId, eyebrow, title, subtitle, className }: HomeSectionHeadingProps): React.JSX.Element {
  return (
    <div className={cn('flex max-w-xl flex-col gap-4', className)}>
      <p className="text-muted-foreground text-xs font-semibold tracking-[0.18em] uppercase">{eyebrow}</p>
      <h2
        id={headingId}
        className="font-display text-foreground text-3xl/[1.15] font-black -tracking-wide text-balance sm:text-4xl lg:text-5xl/[1.12]"
      >
        {title}
      </h2>
      {subtitle === undefined ? null : <p className="text-muted-foreground text-base leading-relaxed">{subtitle}</p>}
    </div>
  );
}
