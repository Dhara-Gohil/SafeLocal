import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-semibold w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary-tint text-primary',
        secondary: 'border-transparent bg-secondary-container text-on-secondary-container',
        destructive: 'border-sos/20 bg-sos-container text-on-sos-container',
        outline: 'border-outline-variant text-on-surface bg-surface-lowest',
        success: 'border-verified/25 bg-verified-container text-on-verified-container',
        warning: 'border-warning/25 bg-warning-container text-on-warning-container',
        neutral: 'border-outline-variant bg-surface-low text-on-surface-variant',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'span';
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
