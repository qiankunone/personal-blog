import type { LucideIcon } from 'lucide-react';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
}

export function SectionHeading({ title, subtitle, icon: Icon }: SectionHeadingProps) {
  return (
    <div className="mb-7">
      <div className="flex items-center gap-2.5">
        {Icon && <Icon className="h-5 w-5 text-[#e8a95c]" strokeWidth={2.2} />}
        <h2 className="art-title text-[1.5rem] sm:text-[1.8rem]">{title}</h2>
        {subtitle && (
          <span className="hidden text-[0.68rem] font-bold tracking-[0.24em] text-[var(--ink-muted)] sm:inline">
            / {subtitle}
          </span>
        )}
      </div>
      <div className="section-rule mt-3" />
    </div>
  );
}
