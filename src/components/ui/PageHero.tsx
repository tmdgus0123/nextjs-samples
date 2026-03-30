import type { ReactNode } from 'react';

type PageHeroProps = {
  badgeIcon?: ReactNode;
  badgeText?: string;
  title: string;
  description: ReactNode;
  topDecorationClassName?: string;
  bottomDecorationClassName?: string;
};

const PageHero = ({
  badgeIcon,
  badgeText,
  title,
  description,
  topDecorationClassName = 'bg-sky-200/40',
  bottomDecorationClassName = 'bg-violet-200/40',
}: PageHeroProps) => {
  return (
    <header className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <div
        className={`absolute -top-20 right-0 h-48 w-48 rounded-full blur-3xl ${topDecorationClassName}`}
      />
      <div
        className={`absolute -bottom-20 left-8 h-48 w-48 rounded-full blur-3xl ${bottomDecorationClassName}`}
      />
      <div className="relative space-y-2">
        {badgeText ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold tracking-wide text-sky-700">
            {badgeIcon}
            {badgeText}
          </span>
        ) : null}
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600">{description}</p>
      </div>
    </header>
  );
};

export default PageHero;
