import * as React from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = {
  default: 'bg-sky-600 text-white hover:bg-sky-700 focus-visible:ring-sky-200 active:bg-sky-800',
  secondary:
    'bg-slate-100 text-slate-800 hover:bg-slate-200 focus-visible:ring-slate-200 active:bg-slate-300',
  ghost:
    'bg-transparent text-slate-700 hover:bg-slate-100 focus-visible:ring-slate-200 active:bg-slate-200',
};

const buttonSizes = {
  default: 'h-11 px-4 py-2',
  sm: 'h-9 px-3 text-sm',
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
};

/**
 * Reusable button component with visual variants and sizes.
 * @param props Button props.
 * @param props.className Additional class names.
 * @param props.variant Visual variant key.
 * @param props.size Size key.
 * @param props.type Native button type.
 * @returns Styled button element.
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center rounded-lg text-sm font-semibold shadow-sm outline-none transition',
          'disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-4',
          buttonVariants[variant],
          buttonSizes[size],
          className,
        )}
        {...props}
      />
    );
  },
);

Button.displayName = 'Button';

export { Button };
